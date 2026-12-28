import { useState, useEffect } from 'react';
import { acknowledgeIncident, getAllIncidents } from '../services/incidentService';
import { IncidentTable } from '../components/dashboard/IncidentTable';
import { CreateIncidentModal } from '../components/modals/CreateIncidentModal';
import { ResolveIncidentModal } from '../components/modals/ResolveIncidentModal';
import { AIAnalysisModal } from '../components/modals/AIAnalysisModal';
import { Plus, Search } from 'lucide-react';

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [resolveTarget, setResolveTarget] = useState(null);
  const [aiTarget, setAiTarget] = useState(null);
  const [acknowledgingId, setAcknowledgingId] = useState(null);

  const handleAcknowledge = async (incident) => {
    try {
      setAcknowledgingId(incident.id);
      await acknowledgeIncident(incident.id);
      await fetchIncidents();
    } catch (err) {
      console.error('Failed to acknowledge incident', err);
    } finally {
      setAcknowledgingId(null);
    }
  };

  const fetchIncidents = async () => {
    try {
      const data = await getAllIncidents();
      setIncidents(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const filtered = incidents.filter((inc) => {
    const matchesSearch =
      inc.title?.toLowerCase().includes(search.toLowerCase()) ||
      inc.serviceName?.toLowerCase().includes(search.toLowerCase()) ||
      inc.incidentNumber?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || inc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="mx-auto max-w-[1480px] space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">Response / tracking</p>
          <h2 className="text-3xl font-bold tracking-tight text-[var(--text)]">Incidents</h2>
          <p className="mt-1 text-sm font-medium text-[var(--text-muted)]">Full lifecycle management and audit trail</p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="brand-button flex min-h-11 items-center gap-2 self-start rounded-lg px-4 text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Report Incident</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="panel flex flex-col justify-between gap-4 rounded-2xl p-4 md:flex-row md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by title, service, or INC-number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="minimal-input rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {['ALL', 'TRIGGERED', 'ACKNOWLEDGED', 'RESOLVED'].map((st) => (
            <button
              type="button"
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg border px-3.5 py-2 text-[11px] font-bold transition-colors ${
                statusFilter === st
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                  : 'border-transparent bg-[var(--bg-grid)] text-[var(--text-muted)] hover:border-[var(--bg-grid)] hover:text-[var(--text)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <IncidentTable
        incidents={filtered}
        onRunAI={(inc) => setAiTarget(inc)}
        onAcknowledge={handleAcknowledge}
        acknowledgingId={acknowledgingId}
        onResolve={(inc) => setResolveTarget(inc)}
        heading="All incidents"
      />

      <CreateIncidentModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={fetchIncidents}
      />
      <ResolveIncidentModal
        isOpen={!!resolveTarget}
        incident={resolveTarget}
        onClose={() => setResolveTarget(null)}
        onResolved={fetchIncidents}
      />
      <AIAnalysisModal
        isOpen={!!aiTarget}
        incident={aiTarget}
        onClose={() => setAiTarget(null)}
      />
    </div>
  );
}
