import { useState, useEffect } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { resolveIncident } from '../../services/incidentService';

export const ResolveIncidentModal = ({ isOpen, incident, onClose, onResolved }) => {
  const [rootCause, setRootCause] = useState('');
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && incident) {
      setRootCause(incident.rootCause || '');
      setResolutionSummary('');
      setError('');
    }
  }, [isOpen, incident]);

  if (!isOpen || !incident) return null;

  const handleResolve = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await resolveIncident(incident.id, {
        rootCause: rootCause || incident.rootCause || 'Root cause analyzed and patch applied',
        resolutionSummary: resolutionSummary || 'Service restored to nominal operating parameters.',
      });
      onResolved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to resolve incident');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--surface-dark)]/55 p-4">
      <div className="panel relative w-full max-w-lg rounded-xl p-6 shadow-xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-md bg-[var(--bg-grid)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-grid)]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--critical)]/10 text-[var(--critical)]">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[var(--text)]">Resolve Incident</h3>
            <p className="text-xs font-mono text-[var(--text)]/75">{incident.incidentNumber} • {incident.serviceName}</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-[var(--critical-soft)] bg-[var(--critical-soft)] p-3 text-xs font-semibold text-[var(--critical)]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[var(--critical)]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleResolve} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[var(--text)] mb-1.5">Root Cause Summary *</label>
            <textarea
              rows={2}
              required
              placeholder="Why did this outage occur? (e.g. Connection pool reached 100% capacity)"
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              className="minimal-input px-4 py-2.5 rounded-lg text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text)] mb-1.5">Resolution Summary *</label>
            <textarea
              rows={3}
              required
              placeholder="What actions were taken to restore service? (e.g. Restarted pods, increased max-pool-size to 50)"
              value={resolutionSummary}
              onChange={(e) => setResolutionSummary(e.target.value)}
              className="minimal-input px-4 py-2.5 rounded-lg text-xs font-medium"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-lg border border-[var(--text)] bg-transparent px-5 text-xs font-semibold text-[var(--text)] transition-colors hover:bg-[var(--accent-soft)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="brand-button min-h-11 rounded-lg px-5 text-xs font-semibold"
            >
              {loading ? 'Resolving...' : 'Confirm Resolution & Notify Slack'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
