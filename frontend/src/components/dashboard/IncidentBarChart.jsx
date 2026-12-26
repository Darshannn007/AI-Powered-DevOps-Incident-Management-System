import { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const asDate = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
};

function buildData(incidents, period) {
  const today = new Date();
  if (period === 'weekly') {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const key = date.toDateString();
      const matching = incidents.filter((incident) => asDate(incident.createdAt)?.toDateString() === key);
      const resolved = incidents.filter((incident) => asDate(incident.resolvedAt)?.toDateString() === key).length;
      return { name: date.toLocaleDateString('en-US', { weekday: 'short' }), opened: matching.length, resolved };
    });
  }

  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);
    const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
    const countMonth = (field) => incidents.filter((incident) => {
      const eventDate = asDate(incident[field]);
      return eventDate && `${eventDate.getFullYear()}-${eventDate.getMonth()}` === monthKey;
    }).length;
    return { name: date.toLocaleDateString('en-US', { month: 'short' }), opened: countMonth('createdAt'), resolved: countMonth('resolvedAt') };
  });
}

export const IncidentBarChart = ({ incidents = [] }) => {
  const [period, setPeriod] = useState('monthly');
  const chartData = useMemo(() => buildData(incidents, period), [incidents, period]);
  const totalOpened = chartData.reduce((sum, item) => sum + item.opened, 0);
  const totalResolved = chartData.reduce((sum, item) => sum + item.resolved, 0);

  return (
    <section className="panel flex min-h-[400px] w-full flex-col rounded-xl p-5 sm:p-6" aria-labelledby="incident-trend-title">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--bg-grid)] pb-4">
        <div>
          <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">Incident activity</p>
          <h2 id="incident-trend-title" className="text-xl font-semibold tracking-tight text-[var(--text)]">Opened and resolved</h2>
          <p className="mt-0.5 text-sm text-[var(--text-muted)]">Based on incident timestamps</p>
        </div>
        <div className="flex rounded-md border border-[var(--bg-grid)] bg-[var(--bg)] p-0.5 text-sm font-semibold" role="group" aria-label="Trend period">
          {['weekly', 'monthly'].map((value) => <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)} className={`min-h-8 rounded px-3 capitalize transition-colors ${period === value ? 'bg-[var(--accent-soft)] text-[var(--text)] shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}>{value}</button>)}
        </div>
      </header>

      <div className="flex items-center gap-4 py-3 text-xs font-semibold text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[var(--critical)]" />Opened · {totalOpened}</span>
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[var(--resolved)]" />Resolved · {totalResolved}</span>
      </div>

      <div role="img" aria-label={`${period} incident activity. ${totalOpened} opened and ${totalResolved} resolved in the displayed period.`} className="min-h-[180px] flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
            <CartesianGrid stroke="var(--bg-grid)" vertical={false} strokeDasharray="2 5" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12, fontWeight: 600 }} dy={8} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} width={28} />
            <Tooltip cursor={{ stroke: 'var(--bg-grid)', strokeDasharray: '3 3' }} content={({ active, payload }) => active && payload?.length ? <div className="rounded-md border border-[var(--bg-grid)] bg-[var(--surface)] px-3 py-2 text-xs shadow-sm"><p className="mb-1 font-semibold text-[var(--text)]">{payload[0].payload.name}</p><p className="text-[var(--text)]">Opened: <strong>{payload[0].payload.opened}</strong></p><p className="text-[var(--text-muted)]">Resolved: <strong>{payload[0].payload.resolved}</strong></p></div> : null} />
            <Line type="monotone" dataKey="opened" name="Opened" stroke="var(--critical)" strokeWidth={2.75} dot={{ r: 3, fill: 'var(--critical)', strokeWidth: 0 }} activeDot={{ r: 5, fill: 'var(--critical)', stroke: 'var(--surface)', strokeWidth: 2 }} />
            <Line type="monotone" dataKey="resolved" name="Resolved" stroke="var(--resolved)" strokeWidth={2.5} dot={{ r: 3, fill: 'var(--resolved)', strokeWidth: 0 }} activeDot={{ r: 5, fill: 'var(--resolved)', stroke: 'var(--surface)', strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <table className="sr-only"><caption>{period} incident activity</caption><thead><tr><th>Period</th><th>Opened</th><th>Resolved</th></tr></thead><tbody>{chartData.map((item) => <tr key={item.name}><th>{item.name}</th><td>{item.opened}</td><td>{item.resolved}</td></tr>)}</tbody></table>
      <div className="mt-3 flex items-center justify-between border-t border-[var(--bg-grid)] pt-3 text-sm"><span className="text-[var(--text-muted)]">Window <strong className="ml-1 text-[var(--text)]">{period === 'monthly' ? '6 months' : '7 days'}</strong></span><span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{incidents.length} total incidents</span></div>
    </section>
  );
};
