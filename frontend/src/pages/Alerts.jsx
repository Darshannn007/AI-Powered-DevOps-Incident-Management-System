import { useEffect, useState } from 'react';
import { Bell, Radio, ShieldCheck } from 'lucide-react';
import { getAllAlerts } from '../services/alertService';
import { SeverityBadge } from '../components/StatusBadge';

function AlertDetails({ alert }) {
  return <div className="flex min-w-0 items-center gap-3">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--bg)] text-[var(--text-muted)]"><Bell className="h-4 w-4" /></span>
    <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[var(--text)]">{alert.alertName}</span><span className="mt-0.5 block truncate text-xs text-[var(--text-muted)]">{alert.serviceName || 'Unknown service'}</span></span>
  </div>;
}

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllAlerts()
      .then((data) => setAlerts(data || []))
      .catch((error) => console.error('Failed to load alerts', error))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-[1480px] space-y-5 pb-10">
      <header className="flex flex-col gap-4 border-b border-[var(--bg-grid)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)]">Observability / webhooks</p><h2 className="text-3xl font-semibold tracking-tight text-[var(--text)]">Alert feed</h2><p className="mt-1 text-sm text-[var(--text-muted)]">Incoming signals from Prometheus and Grafana Alertmanager.</p></div>
        <div className="inline-flex items-center gap-2 self-start rounded-md border border-[var(--resolved-soft)] bg-[var(--resolved-soft)] px-3 py-2 text-xs font-semibold text-[var(--resolved)] sm:self-auto"><Radio className="h-3.5 w-3.5" /><span>Webhook active</span></div>
      </header>

      <section className="panel overflow-hidden rounded-xl" aria-labelledby="alert-stream-title">
        <header className="flex items-center justify-between border-b border-[var(--bg-grid)] px-5 py-4 sm:px-6"><div><p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)]">Live signals</p><h2 id="alert-stream-title" className="mt-0.5 text-base font-semibold text-[var(--text)]">Incoming alerts</h2></div><span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{String(alerts.length).padStart(2, '0')} records</span></header>
        {loading ? <div className="space-y-3 p-5" aria-label="Loading alerts"><div className="h-12 animate-pulse rounded-md bg-[var(--bg)]" /><div className="h-12 animate-pulse rounded-md bg-[var(--bg)]" /></div> : alerts.length === 0 ? <div className="flex min-h-[200px] flex-col items-center justify-center px-6 text-center"><span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--resolved-soft)] text-[var(--resolved)]"><ShieldCheck className="h-5 w-5" /></span><h3 className="text-sm font-semibold text-[var(--text)]">No firing alerts</h3><p className="mt-1 text-xs text-[var(--text-muted)]">The webhook endpoint is listening for telemetry.</p></div> : <>
          <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[640px] table-fixed text-left"><colgroup><col className="w-[52%]" /><col className="w-[28%]" /><col className="w-[20%]" /></colgroup><thead className="bg-[var(--bg)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]"><tr><th scope="col" className="px-6 py-3">Alert / service</th><th scope="col" className="px-3 py-3">Source</th><th scope="col" className="px-6 py-3">Severity</th></tr></thead><tbody className="divide-y divide-[var(--bg-grid)]">{alerts.map((alert) => <tr key={alert.id} className="transition-colors hover:bg-[var(--bg)]"><td className="px-6 py-3.5"><AlertDetails alert={alert} /></td><td className="px-3 py-3.5 text-xs text-[var(--text-muted)]">{alert.alertSource || 'Unknown source'}</td><td className="px-6 py-3.5"><SeverityBadge severity={alert.severity} /></td></tr>)}</tbody></table></div>
          <ul className="divide-y divide-[var(--bg-grid)] md:hidden">{alerts.map((alert) => <li key={alert.id} className="flex items-center justify-between gap-3 px-4 py-4"><AlertDetails alert={alert} /><SeverityBadge severity={alert.severity} /></li>)}</ul>
        </>}
      </section>
    </div>
  );
}
