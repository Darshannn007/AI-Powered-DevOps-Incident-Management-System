import { Check, CheckCircle2, Handshake, Search, Server, Sparkles } from 'lucide-react';
import { SeverityBadge, StatusBadge } from '../StatusBadge';

function AnalyzeAction({ incident, onRunAI, compact = false, label = 'Analyze' }) {
  return (
    <button
      type="button"
      onClick={() => onRunAI?.(incident)}
      aria-label={`Run root cause analysis for ${incident.title}`}
      title="Run root cause analysis"
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--bg-grid)] bg-[var(--surface)] font-semibold text-[var(--text)] transition-colors hover:border-[var(--text)] hover:bg-[var(--accent-soft)] ${
        compact ? 'min-h-9 w-full px-2.5 text-xs' : 'min-h-11 min-w-[104px] rounded-md border-[var(--text)] bg-transparent px-3 text-xs'
      }`}
    >
      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
      <span>{label}</span>
    </button>
  );
}

function AcknowledgeAction({ incident, onAcknowledge, acknowledgingId, compact = false }) {
  if (incident.status !== 'TRIGGERED' || !onAcknowledge) {
    return null;
  }

  const isBusy = acknowledgingId === incident.id;
  return (
    <button
      type="button"
      disabled={isBusy}
      onClick={() => onAcknowledge(incident)}
      aria-label={`Acknowledge ${incident.title}`}
      title="Acknowledge incident"
      className={`inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--warning)] bg-[var(--warning-soft)] font-semibold text-[var(--warning)] transition-colors hover:opacity-90 disabled:opacity-50 ${
        compact ? 'min-h-10 w-full px-2 text-[11px]' : 'min-h-11 min-w-[104px] px-3 text-xs'
      }`}
    >
      <Handshake className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{isBusy ? 'Saving...' : 'Acknowledge'}</span>
    </button>
  );
}

function ResolveAction({ incident, resolved, onResolve, compact = false }) {
  if (resolved) {
    return (
      <span
        className={`inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--resolved-soft)] font-semibold text-[var(--resolved)] ${
          compact ? 'min-h-10 w-full px-2 text-[11px]' : 'min-h-11 min-w-[104px] px-3 text-xs'
        }`}
        aria-label={`${incident.title} resolved`}
      >
        <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        <span>Resolved</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onResolve?.(incident)}
      aria-label={`Resolve ${incident.title}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--surface-dark)] font-semibold text-[var(--text-on-dark)] transition-colors hover:opacity-90 ${
        compact ? 'min-h-10 w-full px-2 text-[11px]' : 'min-h-11 min-w-[104px] px-3 text-xs'
      }`}
    >
      <Check className="h-3.5 w-3.5 shrink-0" />
      <span>Resolve</span>
    </button>
  );
}

function IncidentActions({ incident, resolved, onRunAI, onAcknowledge, acknowledgingId, onResolve }) {
  if (resolved) {
    return (
      <div className="pt-0.5">
        <AnalyzeAction incident={incident} onRunAI={onRunAI} compact label="View AI Root Cause" />
      </div>
    );
  }

  const showAck = incident.status === 'TRIGGERED' && Boolean(onAcknowledge);
  return (
    <div className={`grid gap-2 pt-0.5 ${showAck ? 'grid-cols-3' : 'grid-cols-2'}`}>
      <AnalyzeAction incident={incident} onRunAI={onRunAI} compact />
      {showAck && (
        <AcknowledgeAction
          incident={incident}
          onAcknowledge={onAcknowledge}
          acknowledgingId={acknowledgingId}
          compact
        />
      )}
      <ResolveAction incident={incident} resolved={resolved} onResolve={onResolve} compact />
    </div>
  );
}

function IncidentIdentity({ incident }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--bg-grid)] text-[var(--accent)]">
        <Server aria-hidden="true" className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-[var(--text)]">{incident.title}</span>
        <span className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 text-xs text-[var(--text-muted)]">
          <span className="truncate">{incident.serviceName || 'Unassigned service'}</span>
          {incident.incidentNumber && <span className="font-mono text-[10px] text-[var(--text-muted)]">{incident.incidentNumber}</span>}
        </span>
      </span>
    </div>
  );
}

export const IncidentTable = ({
  incidents = [],
  onRunAI,
  onAcknowledge,
  acknowledgingId,
  onResolve,
  heading = 'Recent incidents',
}) => {
  return (
    <section className="panel overflow-hidden rounded-xl" aria-labelledby="incident-list-title">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bg-grid)] px-5 py-4 sm:px-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">Incident queue</p>
          <h2 id="incident-list-title" className="mt-0.5 text-base font-semibold tracking-tight text-[var(--text)]">
            {heading}
          </h2>
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{String(incidents.length).padStart(2, '0')} records</span>
      </header>

      {incidents.length === 0 ? (
        <div className="flex min-h-[180px] flex-col items-center justify-center px-6 text-center">
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-grid)] text-[var(--accent)]"><Search className="h-4 w-4" /></span>
          <h3 className="text-sm font-semibold text-[var(--text)]">No incidents to show</h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">The queue is clear for the current filter.</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[920px] table-fixed text-left">
              <colgroup><col className="w-[38%]" /><col className="w-[12%]" /><col className="w-[15%]" /><col className="w-[12%]" /><col className="w-[23%]" /></colgroup>
              <thead className="bg-[var(--bg)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                <tr><th scope="col" className="px-6 py-3">Incident / service</th><th scope="col" className="px-3 py-3">Severity</th><th scope="col" className="px-3 py-3">Status</th><th scope="col" className="px-2 py-3 text-center">AI RCA</th><th scope="col" className="px-2 py-3 text-center">Lifecycle</th></tr>
              </thead>
              <tbody className="divide-y divide-[var(--bg-grid)]">
                {incidents.map((incident) => {
                  const resolved = incident.status === 'RESOLVED' || incident.status === 'CLOSED';
                  return <tr key={incident.id} className="transition-colors hover:bg-[var(--bg)]">
                    <td className="px-6 py-3.5"><IncidentIdentity incident={incident} /></td>
                    <td className="px-3 py-3.5"><SeverityBadge severity={incident.severity} /></td>
                    <td className="px-3 py-3.5"><StatusBadge status={incident.status} /></td>
                    <td className="px-2 py-3.5"><div className="flex justify-center"><AnalyzeAction incident={incident} onRunAI={onRunAI} /></div></td>
                    <td className="px-2 py-3.5"><div className="flex flex-wrap items-center justify-center gap-2"><AcknowledgeAction incident={incident} onAcknowledge={onAcknowledge} acknowledgingId={acknowledgingId} /><ResolveAction incident={incident} resolved={resolved} onResolve={onResolve} /></div></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          <ul className="space-y-2.5 p-3 md:hidden">
            {incidents.map((incident) => {
              const resolved = incident.status === 'RESOLVED' || incident.status === 'CLOSED';
              const accentBorder = resolved
                ? 'border-l-[var(--resolved)]'
                : incident.status === 'ACKNOWLEDGED'
                  ? 'border-l-[var(--warning)]'
                  : 'border-l-[var(--critical)]';

              return (
                <li
                  key={incident.id}
                  className={`space-y-2.5 rounded-xl border border-[var(--bg-grid)] border-l-[3px] ${accentBorder} bg-[var(--bg)]/55 p-3.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <SeverityBadge severity={incident.severity} />
                      {incident.incidentNumber && (
                        <span className="truncate font-mono text-[10px] text-[var(--text-muted)]">
                          {incident.incidentNumber}
                        </span>
                      )}
                    </div>
                    <StatusBadge status={incident.status} />
                  </div>

                  <div>
                    <h3 className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-[var(--text)]">
                      {incident.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                      <Server aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span className="truncate">{incident.serviceName || 'Unassigned service'}</span>
                    </div>
                  </div>

                  <IncidentActions
                    incident={incident}
                    resolved={resolved}
                    onRunAI={onRunAI}
                    onAcknowledge={onAcknowledge}
                    acknowledgingId={acknowledgingId}
                    onResolve={onResolve}
                  />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
};
