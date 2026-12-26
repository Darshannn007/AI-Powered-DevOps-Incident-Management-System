const severityStyles = {
  CRITICAL: 'border-[var(--critical)] bg-[var(--critical-soft)] text-[var(--critical)]',
  HIGH: 'border-[var(--critical)] bg-[var(--critical-soft)] text-[var(--critical)]',
  MEDIUM: 'border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]',
  LOW: 'border-[var(--bg-grid)] bg-[var(--bg)] text-[var(--info)]',
};

const statusStyles = {
  TRIGGERED: 'border-[var(--critical-soft)] bg-[var(--critical-soft)] text-[var(--critical)]',
  ACKNOWLEDGED: 'border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]',
  RESOLVED: 'border-[var(--resolved-soft)] bg-[var(--resolved-soft)] text-[var(--resolved)]',
  CLOSED: 'border-[var(--bg-grid)] bg-[var(--bg)] text-[var(--text-muted)]',
};

const statusDots = {
  TRIGGERED: 'bg-[var(--critical)]',
  ACKNOWLEDGED: 'bg-[var(--warning)]',
  RESOLVED: 'bg-[var(--resolved)]',
  CLOSED: 'bg-[var(--text-muted)]',
};

function Badge({ label, tone }) {
  return (
    <span className={`inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-[11px] font-semibold ${tone}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${tone.includes('bg-[var(--critical-soft)]') ? 'bg-[var(--critical)]' : 'bg-current opacity-70'}`} />
      {label || 'Unknown'}
    </span>
  );
}

export const SeverityBadge = ({ severity }) => (
  <Badge label={severity} tone={severityStyles[severity] || severityStyles.LOW} />
);

export const StatusBadge = ({ status }) => {
  const normalized = statusStyles[status] ? status : 'TRIGGERED';
  const dot = statusDots[normalized];
  return (
    <span className={`inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-[11px] font-semibold ${statusStyles[normalized]}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status || 'TRIGGERED'}
    </span>
  );
};
