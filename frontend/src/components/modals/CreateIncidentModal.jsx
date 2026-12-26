import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Flame, AlertCircle } from 'lucide-react';
import { createIncident } from '../../services/incidentService';

export const CreateIncidentModal = ({ isOpen, onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    serviceName: '',
    severity: 'CRITICAL',
    priority: 'P1',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await createIncident(formData);
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to report incident');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--surface-dark)]/55 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-incident-title"
        className="panel relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl p-6 text-[var(--text)] shadow-xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close incident form"
          className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-md bg-[var(--bg-grid)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-grid)]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--critical-soft)] text-[var(--critical)]">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <h3 id="create-incident-title" className="text-xl font-extrabold text-[var(--text)]">Declare New Incident</h3>
            <p className="text-xs font-medium text-[var(--text)]/75">Trigger automatic triage & Slack paging</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-[var(--critical-soft)] bg-[var(--critical-soft)] p-3 text-xs font-semibold text-[var(--critical)]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[var(--critical)]" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[var(--text)]/85 mb-1.5">Incident Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Payment Gateway 504 Timeout"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="minimal-input px-4 py-2.5 rounded-lg text-sm font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--text)]/85 mb-1.5">Service *</label>
              <input
                type="text"
                required
                placeholder="auth-service"
                value={formData.serviceName}
                onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                className="minimal-input px-3 py-2.5 rounded-lg text-xs font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text)]/85 mb-1.5">Severity</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                className="minimal-input px-3 py-2.5 rounded-lg text-xs font-semibold [&_option]:bg-[var(--surface)] [&_option]:text-[var(--text)]"
              >
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text)]/85 mb-1.5">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="minimal-input px-3 py-2.5 rounded-lg text-xs font-semibold [&_option]:bg-[var(--surface)] [&_option]:text-[var(--text)]"
              >
                <option value="P1">P1 (Urgent)</option>
                <option value="P2">P2 (High)</option>
                <option value="P3">P3 (Medium)</option>
                <option value="P4">P4 (Low)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text)]/85 mb-1.5">Error Logs / Description</label>
            <textarea
              rows={3}
              placeholder="Paste relevant stack trace, MySQL connection pool errors, or symptoms..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
              {loading ? 'Declaring...' : 'Trigger Incident & Alert Slack'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
