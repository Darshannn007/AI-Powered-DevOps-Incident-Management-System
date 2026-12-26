import { PhoneCall } from 'lucide-react';

export const OnCallWidget = () => {
  const onCallTeam = [
    { name: 'Darshan Desale', role: 'Primary SRE', initials: 'DD', active: true },
    { name: 'Mayur Desale', role: 'Secondary SRE', initials: 'MD', active: false },
  ];

  return (
    <div className="mist-panel flex h-full min-h-[360px] w-full flex-col justify-between rounded-2xl p-5 sm:p-6">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">DevOps On-Call</span>
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--resolved)] ring-4 ring-[var(--resolved-soft)]" />
        </div>
        <h4 className="text-xl font-bold tracking-tight text-[var(--text)] mt-1.5">Active SRE Shift</h4>
        <p className="text-sm font-medium text-[var(--text-muted)]">Automatic paging & Slack escalation linked</p>
      </div>

      {/* Engineer roster */}
      <div className="my-5 flex flex-col gap-3">
        {onCallTeam.map((member) => (
          <div
            key={member.name}
            className="flex items-center justify-between gap-3 rounded-lg border border-[var(--bg-grid)] bg-[var(--bg)] px-3.5 py-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`h-10 w-10 rounded-full shrink-0 font-bold text-xs flex items-center justify-center ${
                  member.active
                    ? 'bg-[var(--surface-dark)] text-[var(--text-on-dark)]'
                    : 'border border-[var(--bg-grid)] bg-[var(--surface)] text-[var(--text-muted)]'
                }`}
              >
                {member.initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--text)]">{member.name}</p>
                <p className="mt-0.5 text-xs font-medium text-[var(--text-muted)]">{member.role}</p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                member.active
                  ? 'bg-[var(--resolved)] text-[var(--text-on-dark)]'
                  : 'border border-[var(--bg-grid)] bg-[var(--surface)] text-[var(--text-muted)]'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${member.active ? 'bg-[var(--surface)]' : 'bg-[var(--text-muted)]'}`} />
              {member.active ? 'Active' : 'Inactive'}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--bg-grid)] pt-3 text-sm font-medium text-[var(--text-muted)]">
        <span>
          Escalation Rule: <strong className="text-[var(--text)]">15m SLA</strong>
        </span>
        <PhoneCall className="h-3.5 w-3.5 text-[var(--text-muted)]" />
      </div>
    </div>
  );
};
