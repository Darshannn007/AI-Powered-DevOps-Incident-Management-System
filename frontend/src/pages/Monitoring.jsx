import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Cpu,
  Database,
  ExternalLink,
  HardDrive,
  HeartPulse,
  Layers,
  Moon,
  RefreshCw,
  Server,
  Sun,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const DEFAULT_MONITOR_TARGET = 'https://hms-backend-api-cnbphqfpg5hve8g2.eastasia-01.azurewebsites.net';
const MONITOR_TARGET_URL = (import.meta.env.VITE_MONITOR_TARGET_URL || DEFAULT_MONITOR_TARGET).replace(/\/+$/, '');
const CONFIGURED_GRAFANA_URL = import.meta.env.VITE_GRAFANA_URL?.trim().replace(/\/+$/, '');

function sumPrometheusMetric(text, metricName, labelFilter = '') {
  const lines = text.split('\n');
  let total = 0;
  let found = false;

  for (const line of lines) {
    if (!line || line.startsWith('#')) continue;
    if (!line.startsWith(metricName)) continue;

    const nextChar = line[metricName.length];
    if (nextChar !== ' ' && nextChar !== '{') continue;
    if (labelFilter && !line.includes(labelFilter)) continue;

    const parts = line.trim().split(/\s+/);
    const val = Number.parseFloat(parts[parts.length - 1]);
    if (!Number.isNaN(val)) {
      total += val;
      found = true;
    }
  }

  return found ? total : null;
}

function formatUptime(seconds) {
  if (seconds == null || Number.isNaN(seconds)) return '—';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export default function Monitoring() {
  const isLocalhost =
    typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const hasGrafana = Boolean(CONFIGURED_GRAFANA_URL || isLocalhost);
  const grafanaBaseUrl = CONFIGURED_GRAFANA_URL || 'http://localhost:3000';

  const [viewMode, setViewMode] = useState(hasGrafana ? 'grafana' : 'live');
  const [theme, setTheme] = useState('light');
  const [iframeKey, setIframeKey] = useState(0);

  const [telemetry, setTelemetry] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  const dashboardUrl = `${grafanaBaseUrl}/d/apdims-sre-dash/apdims-sre-core-monitoring-dashboard?kiosk&theme=${theme}&refresh=5s`;
  const fullGrafanaUrl = `${grafanaBaseUrl}/d/apdims-sre-dash/apdims-sre-core-monitoring-dashboard`;
  const prometheusEndpoint = `${MONITOR_TARGET_URL}/actuator/prometheus`;

  const fetchLiveMetrics = useCallback(async () => {
    try {
      const [promRes, healthRes] = await Promise.all([
        fetch(prometheusEndpoint),
        fetch(`${MONITOR_TARGET_URL}/actuator/health`).catch(() => null),
      ]);

      if (!promRes.ok) {
        throw new Error(`Metrics endpoint returned ${promRes.status}`);
      }

      const promText = await promRes.text();
      let healthStatus = 'UP';
      if (healthRes && healthRes.ok) {
        const healthJson = await healthRes.json();
        healthStatus = healthJson?.status || 'UP';
      }

      const heapUsedBytes = sumPrometheusMetric(promText, 'jvm_memory_used_bytes', 'area="heap"') || 0;
      const heapMaxBytes = sumPrometheusMetric(promText, 'jvm_memory_max_bytes', 'area="heap"') || 0;
      const heapUsedMb = heapUsedBytes / (1024 * 1024);
      const heapMaxMb = heapMaxBytes > 0 ? heapMaxBytes / (1024 * 1024) : 512;
      const heapPct = Math.min(100, Math.round((heapUsedMb / heapMaxMb) * 1000) / 10);

      const cpuRaw = sumPrometheusMetric(promText, 'process_cpu_usage');
      const cpuPct = cpuRaw != null ? Math.round(cpuRaw * 1000) / 10 : 0;

      const liveThreads = sumPrometheusMetric(promText, 'jvm_threads_live_threads') || 0;
      const uptimeSeconds = sumPrometheusMetric(promText, 'process_uptime_seconds');
      const httpRequests = sumPrometheusMetric(promText, 'http_server_requests_seconds_count') || 0;
      const dbActive = sumPrometheusMetric(promText, 'hikaricp_connections_active') ?? 0;
      const dbMax = sumPrometheusMetric(promText, 'hikaricp_connections_max') ?? 10;

      const nowLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      setTelemetry({
        healthStatus,
        heapUsedMb: Math.round(heapUsedMb),
        heapMaxMb: Math.round(heapMaxMb),
        heapPct,
        cpuPct,
        liveThreads: Math.round(liveThreads),
        uptime: formatUptime(uptimeSeconds),
        httpRequests: Math.round(httpRequests),
        dbActive: Math.round(dbActive),
        dbMax: Math.round(dbMax),
      });

      setHistory((prev) => [
        ...prev.slice(-14),
        {
          time: nowLabel,
          cpu: cpuPct,
          memory: heapPct,
        },
      ]);
      setLastUpdated(nowLabel);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to reach live Prometheus actuator endpoint.');
    } finally {
      setLoading(false);
    }
  }, [prometheusEndpoint]);

  useEffect(() => {
    if (viewMode !== 'live') return undefined;
    fetchLiveMetrics();
    const interval = setInterval(fetchLiveMetrics, 5000);
    return () => clearInterval(interval);
  }, [viewMode, fetchLiveMetrics]);

  const handleRefresh = () => {
    if (viewMode === 'grafana') {
      setIframeKey((prev) => prev + 1);
    } else {
      fetchLiveMetrics();
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="mx-auto flex max-w-[1480px] flex-col gap-6 pb-10">
      {/* Top Header Card */}
      <div className="panel flex flex-col justify-between gap-4 rounded-2xl p-5 sm:p-6 md:flex-row md:items-center">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--text)]">
              <Activity className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              HMS Live Telemetry
            </h1>
            <span className="surface-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              Live 5s Scrape
            </span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            {viewMode === 'grafana'
              ? 'Real-time JVM, CPU, Memory, and HTTP metrics scraped from HMS by Prometheus and visualized via Grafana.'
              : 'Real-time JVM, CPU, Memory, HikariCP, and HTTP telemetry scraped every 5s from the monitored HMS backend (/actuator/prometheus).'}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasGrafana && (
            <div className="surface-pill flex items-center rounded-xl p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('grafana')}
                className={`rounded-lg px-3 py-1.5 transition-colors ${
                  viewMode === 'grafana'
                    ? 'bg-[var(--surface-dark)] text-[var(--text-on-dark)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Grafana
              </button>
              <button
                type="button"
                onClick={() => setViewMode('live')}
                className={`rounded-lg px-3 py-1.5 transition-colors ${
                  viewMode === 'live'
                    ? 'bg-[var(--surface-dark)] text-[var(--text-on-dark)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                Live Metrics
              </button>
            </div>
          )}

          {viewMode === 'grafana' && (
            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} theme`}
              className="surface-pill flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface)]"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-4 w-4 text-[var(--text)]/80" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4 text-[var(--text)]" />
                  <span>Light Mode</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleRefresh}
            title="Reload metrics view"
            className="surface-pill rounded-xl p-2.5 text-[var(--text)] transition-colors hover:bg-[var(--surface)]"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <a
            href={viewMode === 'grafana' ? fullGrafanaUrl : prometheusEndpoint}
            target="_blank"
            rel="noopener noreferrer"
            className="brand-button flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold"
          >
            <span>{viewMode === 'grafana' ? 'Open in Grafana' : 'Raw Prometheus'}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {viewMode === 'grafana' ? (
        <div className="panel overflow-hidden rounded-2xl p-3 sm:p-4">
          <div className="relative h-[min(78vh,900px)] min-h-[520px] w-full overflow-hidden rounded-xl border border-[var(--bg-grid)] bg-[var(--surface-dark)]">
            <iframe
              key={iframeKey}
              src={dashboardUrl}
              title="APDIMS SRE Core Monitoring Dashboard"
              className="h-full w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {error && (
            <div className="panel rounded-2xl border border-[var(--critical-soft)] bg-[var(--critical-soft)] p-4 text-xs font-medium text-[var(--critical)]">
              {error} (Render free tier instances sleep after inactivity — click refresh if the backend is waking up.)
            </div>
          )}

          {/* Live Metric KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <div className="panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                <span>Backend Health</span>
                <HeartPulse className="h-4 w-4 text-[var(--resolved)]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[var(--text)]">
                {loading ? '—' : telemetry?.healthStatus || 'UP'}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Uptime: {telemetry?.uptime || '—'}
              </p>
            </div>

            <div className="panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                <span>Process CPU</span>
                <Cpu className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[var(--text)]">
                {loading ? '—' : `${telemetry?.cpuPct ?? 0}%`}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Threshold &lt; 85% · {(telemetry?.cpuPct ?? 0) > 85 ? 'BREACHED' : 'Normal'}
              </p>
            </div>

            <div className="panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                <span>JVM Heap</span>
                <HardDrive className="h-4 w-4 text-[var(--warning)]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[var(--text)]">
                {loading ? '—' : `${telemetry?.heapUsedMb ?? 0} MB`}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {telemetry ? `${telemetry.heapPct}% / ${telemetry.heapMaxMb} MB (Max 80%)` : 'Threshold < 80%'}
              </p>
            </div>

            <div className="panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                <span>Live Threads</span>
                <Layers className="h-4 w-4 text-[var(--info)]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[var(--text)]">
                {loading ? '—' : telemetry?.liveThreads ?? 0}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Active JVM threads
              </p>
            </div>

            <div className="panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                <span>DB Pool (Hikari)</span>
                <Database className="h-4 w-4 text-[var(--resolved)]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[var(--text)]">
                {loading ? '—' : `${telemetry?.dbActive ?? 0} / ${telemetry?.dbMax ?? 10}`}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Threshold &lt; 80% active
              </p>
            </div>

            <div className="panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
                <span>HTTP Requests</span>
                <Server className="h-4 w-4 text-[var(--text)]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[var(--text)]">
                {loading ? '—' : telemetry?.httpRequests?.toLocaleString() ?? 0}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Last scrape: {lastUpdated || '—'}
              </p>
            </div>
          </div>

          {/* Live CPU & Heap Chart */}
          <div className="panel rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold text-[var(--text)]">
                  Live CPU & JVM Heap Utilization (%)
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Streaming real-time samples every 5 seconds from {MONITOR_TARGET_URL}/actuator/prometheus
                </p>
              </div>
              <span className="surface-pill rounded-lg px-3 py-1 text-xs font-medium text-[var(--text-muted)]">
                {history.length} samples buffered
              </span>
            </div>

            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16a34a" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f172a" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0f172a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="memory"
                    name="JVM Heap %"
                    stroke="#0f172a"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#memGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="cpu"
                    name="Process CPU %"
                    stroke="#16a34a"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#cpuGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
