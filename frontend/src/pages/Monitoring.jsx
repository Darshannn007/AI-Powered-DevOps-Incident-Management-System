import { useState } from 'react';
import { Activity, ExternalLink, RefreshCw, Moon, Sun } from 'lucide-react';

export default function Monitoring() {
  const [theme, setTheme] = useState('light');
  const [iframeKey, setIframeKey] = useState(0);

  // Direct dashboard URL with kiosk mode (hides Grafana navbars for seamless embedding)
  const grafanaBaseUrl = import.meta.env.VITE_GRAFANA_URL || 'http://localhost:3000';
  const dashboardUrl = `${grafanaBaseUrl}/d/apdims-sre-dash/apdims-sre-core-monitoring-dashboard?kiosk&theme=${theme}&refresh=5s`;
  const fullGrafanaUrl = `${grafanaBaseUrl}/d/apdims-sre-dash/apdims-sre-core-monitoring-dashboard`;

  const handleRefresh = () => {
    setIframeKey((prev) => prev + 1);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="mx-auto flex max-w-[1480px] flex-col gap-6 pb-10">
      {/* Top Header Card */}
      <div className="panel flex flex-col justify-between gap-4 rounded-2xl p-5 sm:p-6 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--text)]">
              <Activity className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-[var(--text)] tracking-tight">
              SRE System Telemetry
            </h1>
            <span className="surface-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              Live 5s Scrape
            </span>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Real-time JVM, CPU, Memory, and HTTP metrics ingested by Prometheus and visualized via embedded Grafana.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} theme`}
            className="surface-pill flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface)]"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-4 h-4 text-[var(--text)]/80" />
                <span>Dark Mode</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-[var(--text)]" />
                <span>Light Mode</span>
              </>
            )}
          </button>

          {/* Reload Iframe */}
          <button
            type="button"
            onClick={handleRefresh}
            title="Reload metrics view"
            className="surface-pill rounded-xl p-2.5 text-[var(--text)] transition-colors hover:bg-[var(--surface)]"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Open in full Grafana window */}
          <a
            href={fullGrafanaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="brand-button px-4 py-2.5 rounded-lg font-bold text-xs flex items-center gap-2"
          >
            <span>Open in Grafana</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Embedded Grafana Dashboard Card */}
      <div className="panel overflow-hidden rounded-2xl p-3 sm:p-4">
        <div className="relative h-[min(78vh,900px)] min-h-[520px] w-full overflow-hidden rounded-xl border border-[var(--bg-grid)] bg-[var(--surface-dark)]">
          <iframe
            key={iframeKey}
            src={dashboardUrl}
            title="APDIMS SRE Core Monitoring Dashboard"
            className="w-full h-full border-0"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}
