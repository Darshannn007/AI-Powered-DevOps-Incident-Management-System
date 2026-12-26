import { Plus } from 'lucide-react';

export const WelcomeHeader = ({ onOpenCreateModal }) => {
  const today = new Date().toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="relative flex flex-col gap-5 border-b border-[var(--bg-grid)] pb-0 md:flex-row md:items-end md:justify-between">
      {/* Page title */}
      <div className="relative -top-2">
        <div className="mb-1 flex items-center gap-2.5"><span className="h-[3px] w-7 rounded-full bg-[var(--accent)]" /><p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">Incident response / live</p></div>
        <h1 className="text-[34px] font-extrabold leading-[1.1] tracking-[-0.045em] text-[var(--text)] md:text-[42px]">Control room</h1>
        <p className="mt-1 text-sm font-medium text-[var(--text-muted)]">
          Service health, incident activity and on-call coverage.
        </p>
      </div>

      {/* Date Pill & Primary Action Button */}
      <div className="flex flex-wrap items-center gap-3 md:absolute md:-top-3 md:right-0">
        <div className="hidden flex-col items-end px-1 text-right sm:flex">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-muted)]">Today</span>
          <span className="text-xs font-semibold tabular-nums text-[var(--text)]">{today}</span>
        </div>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="brand-button flex min-h-11 items-center gap-2 rounded-lg px-4 text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Add Incident</span>
        </button>
      </div>
    </div>
  );
};
