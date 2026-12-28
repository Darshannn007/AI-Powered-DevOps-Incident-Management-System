import { Suspense, lazy, useState, useEffect } from 'react';
import { Activity, BellRing, Clock3, Layers3 } from 'lucide-react';
import { acknowledgeIncident, getAllIncidents } from '../services/incidentService';
import { getActiveAlerts } from '../services/alertService';
import { WelcomeHeader } from '../components/dashboard/WelcomeHeader';
import { IncidentTable } from '../components/dashboard/IncidentTable';
import { OnCallWidget } from '../components/dashboard/OnCallWidget';
import { CreateIncidentModal } from '../components/modals/CreateIncidentModal';
import { ResolveIncidentModal } from '../components/modals/ResolveIncidentModal';
import { AIAnalysisModal } from '../components/modals/AIAnalysisModal';

const IncidentBarChart = lazy(() =>
  import('../components/dashboard/IncidentBarChart').then((module) => ({
    default: module.IncidentBarChart,
  }))
);

export default function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [resolveTarget, setResolveTarget] = useState(null);
  const [aiTarget, setAiTarget] = useState(null);
  const [acknowledgingId, setAcknowledgingId] = useState(null);

  const handleAcknowledge = async (incident) => {
    try {
      setAcknowledgingId(incident.id);
      await acknowledgeIncident(incident.id);
      await fetchDashboardData();
    } catch (e) {
      console.error('Failed to acknowledge incident', e);
    } finally {
      setAcknowledgingId(null);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [incList, alertList] = await Promise.all([
        getAllIncidents().catch(() => []),
        getActiveAlerts().catch(() => []),
      ]);
      setIncidents(incList || []);
      setAlerts(alertList || []);
    } catch (e) {
      console.error('Failed to load dashboard data', e);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const criticalOutages = incidents.filter(
    (i) => i.severity === 'CRITICAL' && (i.status === 'TRIGGERED' || i.status === 'ACKNOWLEDGED')
  );
  const openIncidents = incidents.filter((incident) => !['RESOLVED', 'CLOSED'].includes(incident.status));

  return (
    <div className="relative isolate min-h-full">
      <div className="relative z-10 mx-auto max-w-[1480px] space-y-3 pb-10 ui-stagger">
        {/* Operations heading and primary actions */}
        <WelcomeHeader onOpenCreateModal={() => setIsCreateOpen(true)} />

        {/* Summary metrics */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Operations summary">
          <article className="flex min-h-[148px] flex-col justify-between rounded-xl border border-[var(--surface-dark)] bg-[var(--surface-dark)] p-5 text-[var(--text-on-dark)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-on-dark-2)]">System status</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[var(--text-on-dark)]"><Activity aria-hidden="true" className="h-4 w-4" /></span>
            </div>
            <div><span className="flex items-center gap-2 text-base font-semibold text-[var(--text-on-dark)]"><span className={`h-2 w-2 rounded-full ${criticalOutages.length ? 'bg-[var(--critical)]' : 'bg-[var(--resolved)]'}`} />{criticalOutages.length ? 'Degraded' : 'Operational'}</span><p className="mt-1 text-sm text-[var(--text-on-dark-2)]">{criticalOutages.length} critical active</p></div>
          </article>

          <article className="panel flex min-h-[148px] flex-col justify-between rounded-xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3"><span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Open incidents</span><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-grid)] text-[var(--text)]"><Layers3 aria-hidden="true" className="h-4 w-4" /></span></div>
            <div><strong className="metric-value block text-[34px] leading-none text-[var(--text)]">{openIncidents.length}</strong><p className="mt-2 text-sm font-medium text-[var(--text-muted)]">of {incidents.length} total</p></div>
          </article>

          <article className="panel flex min-h-[148px] flex-col justify-between rounded-xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3"><span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Firing alerts</span><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--critical-soft)] text-[var(--critical)]"><BellRing aria-hidden="true" className="h-4 w-4" /></span></div>
            <div><strong className="metric-value block text-[34px] leading-none text-[var(--critical)]">{alerts.length}</strong><p className="mt-2 text-sm font-medium text-[var(--text-muted)]">currently active</p></div>
          </article>

          <article className="panel flex min-h-[148px] flex-col justify-between rounded-xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3"><span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Response target</span><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--text)]"><Clock3 aria-hidden="true" className="h-4 w-4" /></span></div>
            <div><strong className="metric-value block text-[34px] leading-none text-[var(--text)]">15m</strong><p className="mt-2 text-sm font-medium text-[var(--text-muted)]">incident acknowledgement</p></div>
          </article>
        </section>

        <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-12">
          <section aria-label="Incident resolution trend" className="flex xl:col-span-8">
            <Suspense
              fallback={<div aria-hidden="true" className="panel min-h-[360px] w-full rounded-xl" />}
            >
              <IncidentBarChart incidents={incidents} />
            </Suspense>
          </section>

          <section aria-label="On-call engineers" className="flex xl:col-span-4">
            <OnCallWidget />
          </section>
        </div>

        {/* Recent incidents across the full dashboard width */}
        <section className="w-full" aria-label="Recent incidents">
          <IncidentTable
            incidents={incidents.slice(0, 5)}
            onRunAI={(inc) => setAiTarget(inc)}
            onAcknowledge={handleAcknowledge}
            acknowledgingId={acknowledgingId}
            onResolve={(inc) => setResolveTarget(inc)}
          />
        </section>

        {/* Popups & Modals */}
        <CreateIncidentModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onCreated={fetchDashboardData}
        />

        <ResolveIncidentModal
          isOpen={!!resolveTarget}
          incident={resolveTarget}
          onClose={() => setResolveTarget(null)}
          onResolved={fetchDashboardData}
        />

        <AIAnalysisModal
          isOpen={!!aiTarget}
          incident={aiTarget}
          onClose={() => setAiTarget(null)}
        />
      </div>
    </div>
  );
}
