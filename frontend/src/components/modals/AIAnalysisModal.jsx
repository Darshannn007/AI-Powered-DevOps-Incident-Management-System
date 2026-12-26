import { useState, useEffect, useCallback } from 'react';
import { X, Sparkles, Brain, CheckSquare, ShieldAlert, RefreshCw } from 'lucide-react';
import { analyzeWithGemini, getLatestAiAnalysis } from '../../services/aiService';

export const AIAnalysisModal = ({ isOpen, incident, onClose }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const triggerFreshAnalysis = useCallback(async () => {
    if (!incident) return;
    setLoading(true);
    setError('');
    try {
      const fresh = await analyzeWithGemini(incident.id);
      setAnalysis(fresh);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Gemini AI diagnosis failed');
    } finally {
      setLoading(false);
    }
  }, [incident]);

  const loadOrRunAnalysis = useCallback(async () => {
    if (!incident) return;
    setLoading(true);
    setError('');
    try {
      const existing = await getLatestAiAnalysis(incident.id);
      setAnalysis(existing);
      setLoading(false);
    } catch {
      triggerFreshAnalysis();
    }
  }, [incident, triggerFreshAnalysis]);

  useEffect(() => {
    if (isOpen && incident) {
      loadOrRunAnalysis();
    }
  }, [isOpen, incident, loadOrRunAnalysis]);

  if (!isOpen || !incident) return null;

  const isHeuristicFallback = analysis?.modelUsed?.includes('heuristic') || false;
  const modelLabel = analysis
    ? (isHeuristicFallback ? 'Heuristic fallback' : analysis.modelUsed || 'AI analysis')
    : 'gemini-3.5-flash';
  const rootCauseSummary = isHeuristicFallback && analysis?.rootCauseSummary && !/^possible cause\b/i.test(analysis.rootCauseSummary)
    ? `Possible cause (heuristic): ${analysis.rootCauseSummary}`
    : analysis?.rootCauseSummary;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--surface-dark)]/55">
      <div role="dialog" aria-modal="true" aria-labelledby="analysis-title" className="panel rounded-xl p-6 sm:p-8 max-w-2xl w-full shadow-xl relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close analysis"
          className="absolute top-6 right-6 w-11 h-11 rounded-md bg-[var(--bg-grid)] hover:bg-[var(--bg-grid)] flex items-center justify-center text-[var(--text)] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-lg bg-[var(--accent-soft)] text-[var(--text)] flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 id="analysis-title" className="text-xl font-semibold text-[var(--text)]">SRE incident diagnosis</h3>
              <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-md bg-[var(--bg-grid)] text-[var(--text-muted)]">
                {modelLabel}
              </span>
            </div>
            <p className="text-xs font-medium text-[var(--text)]/75">
              {incident.incidentNumber} • {incident.serviceName}
            </p>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-16 text-center">
            <RefreshCw className="w-10 h-10 mx-auto text-[var(--text)] animate-spin mb-4" />
            <p className="text-sm font-bold text-[var(--text)]">Gemini AI is diagnosing logs & metrics...</p>
            <p className="text-xs text-[var(--text)]/75 mt-1">Cross-referencing SRE runbooks and error signatures</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-4 bg-[var(--critical-soft)] border border-[var(--critical-soft)] rounded-xl text-xs font-semibold text-[var(--text)] mb-4">
            {error}
          </div>
        )}

        {/* Analysis Result Card */}
        {analysis && !loading && (
          <div className="space-y-5">
            {/* Confidence Score Pill */}
            {!isHeuristicFallback && analysis.confidenceScore != null && (
              <div className="flex items-center justify-between p-4 bg-[var(--bg)] rounded-lg">
                <div className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-[var(--text)]" />
                  <span className="text-xs font-bold text-[var(--text)]">Diagnosis Confidence</span>
                </div>
                <span className="text-sm font-bold text-[var(--bg)] bg-[var(--surface-dark)] px-3 py-1 rounded-full">
                  {(analysis.confidenceScore * 100).toFixed(0)}%
                </span>
              </div>
            )}

            {/* Root Cause Summary */}
            <div className="p-5 bg-[var(--surface)] border border-[var(--bg-grid)] rounded-lg">
              <h4 className="text-xs font-bold text-[var(--text)]/75 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[var(--text)]" />
                {isHeuristicFallback ? 'Possible cause · heuristic' : 'Root Cause Analysis'}
              </h4>
              <p className="text-sm font-medium text-[var(--text)] leading-relaxed">
                {rootCauseSummary}
              </p>
              {isHeuristicFallback && <p className="mt-3 text-xs text-[var(--text-muted)]">Rule-based fallback suggestion. Verify against incident logs and telemetry before taking action.</p>}
            </div>

            {/* Suggested Actions Checklist */}
            <div className="p-5 bg-[var(--surface)] border border-[var(--bg-grid)] rounded-lg">
              <h4 className="text-xs font-bold text-[var(--text)]/75 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-[var(--text)]" />
                Recommended Remediation Steps
              </h4>
              <ul className="space-y-2.5">
                {analysis.suggestedActions?.map((action, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs font-medium text-[var(--text)]">
                    <span className="w-5 h-5 rounded-md bg-[var(--bg-grid)] text-[var(--text-muted)] font-semibold flex items-center justify-center shrink-0 text-[11px] mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Prevention Tip */}
            {analysis.preventionTip && (
              <div className="p-4 bg-[var(--bg-grid)] border border-[var(--bg-grid)] rounded-lg text-xs">
                <span className="font-semibold text-[var(--text)] block mb-1">SRE prevention rule</span>
                <span className="font-medium text-[var(--text)]/80">{analysis.preventionTip}</span>
              </div>
            )}

            {/* Re-analyze Button */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={triggerFreshAnalysis}
                className="flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold text-[var(--text-on-dark)] bg-[var(--surface-dark)] hover:bg-[var(--surface-dark)] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-analyze with Gemini</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
