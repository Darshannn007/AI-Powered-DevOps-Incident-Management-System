import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { testSlackAlert } from '../services/notificationService';
import {
  Bell, X, CheckCheck, AlertTriangle, Zap, ShieldAlert, CheckCircle2,
  ShieldCheck, LogOut, LayoutGrid, Flame, Activity, Send,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/incidents', label: 'Incidents', icon: Flame },
  { to: '/alerts', label: 'Alert feed', icon: Bell },
  { to: '/monitoring', label: 'Telemetry', icon: Activity },
];

const INITIAL_NOTIFICATIONS = [
  { id: 1, icon: ShieldAlert, color: 'bg-[var(--critical)] text-[var(--text-on-dark)]', title: 'SLA breach detected', message: 'A critical incident crossed the 15 minute response target.', time: '2m ago', read: false },
  { id: 2, icon: Zap, color: 'bg-[var(--surface-dark)] text-[var(--text-on-dark)]', title: 'AI analysis complete', message: 'Root cause analysis is ready for review.', time: '8m ago', read: false },
  { id: 3, icon: AlertTriangle, color: 'bg-[var(--warning)] text-[var(--text-on-dark)]', title: 'Alert storm suppressed', message: 'Duplicate alerts were grouped into one active incident.', time: '15m ago', read: false },
  { id: 4, icon: CheckCircle2, color: 'bg-[var(--critical-soft)] text-[var(--critical)]', title: 'Incident resolved', message: 'An engineer restored the service within SLA.', time: '32m ago', read: true },
];

export default function Mainlayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [testingSlack, setTestingSlack] = useState(false);
  const [slackMessage, setSlackMessage] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const unreadCount = notifications.filter((item) => !item.read).length;
  const currentPage = NAV_ITEMS.find((item) => location.pathname.startsWith(item.to))?.label || 'Overview';

  const handleTestSlack = async () => {
    setTestingSlack(true);
    try {
      await testSlackAlert(user?.fullName || 'Darshan');
      setSlackMessage('Slack alert sent');
    } catch (err) {
      setSlackMessage(`Slack failed: ${err.message || 'Error'}`);
    } finally {
      setTestingSlack(false);
      setTimeout(() => setSlackMessage(''), 4000);
    }
  };

  const renderNavigation = (mobile = false) => NAV_ITEMS.map(({ to, label, icon: Icon }) => (
    <NavLink
      key={to}
      to={to}
      className={({ isActive }) =>
        mobile
          ? `flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] font-semibold transition-colors ${
              isActive
                ? 'bg-[var(--accent-soft)] text-[var(--text)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-grid)] hover:text-[var(--text)]'
            }`
          : `group relative flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-[var(--surface)] font-semibold text-[var(--text)] before:absolute before:bottom-2 before:left-0 before:top-2 before:w-[2px] before:rounded-full before:bg-[var(--accent)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-grid)] hover:text-[var(--text)]'
            }`
      }
    >
      <Icon className={mobile ? 'h-4 w-4 shrink-0' : 'h-[18px] w-[18px] shrink-0'} />
      <span className="truncate">{label}</span>
    </NavLink>
  ));

  return (
    <div className="app-canvas flex h-screen min-h-[560px] overflow-hidden text-[var(--text)]">
      <aside className="hidden w-[224px] shrink-0 flex-col border-r border-[var(--bg-grid)] bg-[var(--sidebar-bg)] px-3.5 py-5 text-[var(--text)] lg:flex">
        <Link to="/dashboard" className="mb-10 flex items-center gap-3 px-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-dark)] text-[var(--text-on-dark)]"><ShieldCheck className="h-[18px] w-[18px]" /></span>
          <span><strong className="block text-base font-semibold tracking-tight">APDIMS</strong><small className="font-mono text-[9px] tracking-[0.12em] text-[var(--text-muted)]">INCIDENT OPS</small></span>
        </Link>
        <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">Workspace</p>
        <nav aria-label="Primary" className="space-y-1">{renderNavigation()}</nav>
        <div className="mt-auto border-t border-[var(--bg-grid)] px-3 pt-4">
          <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold"><span className="h-1.5 w-1.5 rounded-full bg-[var(--resolved)]" />All systems operational</div>
          <p className="text-[10px] leading-relaxed text-[var(--text-muted)]">Incident pipelines are online.</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="relative z-30 flex h-[64px] shrink-0 items-center justify-between border-b border-[var(--bg-grid)] bg-[var(--nav-bg)] px-4 md:px-7">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="flex items-center gap-2 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--surface-dark)] text-[var(--text-on-dark)]"><ShieldCheck className="h-4 w-4" /></span>
              <span className="font-bold tracking-tight">APDIMS</span>
            </Link>
            <div className="hidden lg:block"><p className="font-mono text-[10px] tracking-[0.04em] text-[var(--text-muted)]">APDIMS / operations</p><h1 className="text-sm font-semibold text-[var(--text)]">{currentPage}</h1></div>
          </div>
          <div className="relative flex items-center gap-3">
            <button
              type="button"
              aria-label={testingSlack ? 'Sending Slack test' : 'Test Slack'}
              onClick={handleTestSlack}
              disabled={testingSlack}
              title={slackMessage || (testingSlack ? 'Sending Slack test...' : 'Test Slack')}
              className="surface-pill flex h-10 min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors hover:bg-[var(--surface)] disabled:opacity-60 sm:px-3.5"
            >
              <Send aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span className="hidden sm:inline">{testingSlack ? 'Sending...' : 'Test Slack'}</span>
            </button>
            {slackMessage && <span role="status" aria-live="polite" className="absolute right-[calc(100%-2rem)] top-12 z-50 max-w-[min(260px,calc(100vw-2rem))] truncate rounded-lg border border-[var(--bg-grid)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] shadow-md">{slackMessage}</span>}
            <div className="relative">
              <button type="button" aria-label="Notifications" aria-expanded={notifOpen} onClick={() => setNotifOpen((open) => !open)} className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--bg-grid)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--bg-grid)]">
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--critical)] px-1 text-[10px] font-bold text-[var(--text-on-dark)]">{unreadCount}</span>}
              </button>
              {notifOpen && <div className="absolute right-0 top-12 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-[var(--bg-grid)] bg-[var(--surface)] shadow-xl">
                <div className="flex items-center justify-between border-b border-[var(--bg-grid)] px-4 py-3.5"><div><h2 className="text-sm font-bold">Notifications</h2><p className="text-xs text-[var(--text-muted)]">{unreadCount} unread</p></div><div className="flex gap-2">{unreadCount > 0 && <button type="button" onClick={() => setNotifications((items) => items.map((item) => ({ ...item, read: true })))} className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-[var(--critical)] hover:bg-[var(--critical-soft)]"><CheckCheck className="h-3.5 w-3.5" />Clear unread</button>}<button type="button" aria-label="Close notifications" onClick={() => setNotifOpen(false)} className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-grid)]"><X className="h-4 w-4" /></button></div></div>
                <div className="max-h-[360px] overflow-y-auto">{notifications.map(({ id, icon: Icon, color, title, message, time, read }) => <button type="button" key={id} onClick={() => setNotifications((items) => items.map((item) => item.id === id ? { ...item, read: true } : item))} className={`flex w-full gap-3 border-b border-[var(--bg-grid)] px-4 py-3 text-left hover:bg-[var(--bg)] ${read ? '' : 'bg-[var(--bg)]'}`}><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${color}`}><Icon className="h-4 w-4" /></span><span className="min-w-0 flex-1"><span className="flex justify-between gap-2 text-xs font-bold"><span>{title}</span><span className="shrink-0 text-[10px] font-medium text-[var(--text-muted)]">{time}</span></span><span className="mt-1 block text-[11px] leading-relaxed text-[var(--text-muted)]">{message}</span></span></button>)}</div>
              </div>}
            </div>
            <div className="hidden items-center gap-2.5 border-l border-[var(--bg-grid)] pl-3 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--critical-soft)] text-xs font-bold text-[var(--critical)]">{user?.fullName?.charAt(0)?.toUpperCase() || 'D'}</div>
              <div className="hidden md:block"><p className="text-xs font-bold leading-tight">{user?.fullName || 'Darshan Desale'}</p><p className="text-[10px] font-medium text-[var(--text-muted)]">{user?.role || 'Lead SRE'}</p></div>
              <button type="button" onClick={logout} title="Logout" aria-label="Logout" className="ml-1 rounded-lg p-2 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-grid)] hover:text-[var(--text)]"><LogOut className="h-4 w-4" /></button>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Logout"
              aria-label="Logout"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--bg-grid)] bg-[var(--surface)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-grid)] hover:text-[var(--text)] sm:hidden"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="relative flex-1 overflow-y-auto px-4 pb-24 pt-5 sm:px-6 lg:px-9 lg:py-7 ui-enter"><Outlet context={{ testingSlack, slackMessage, handleTestSlack }} /></main>

        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 gap-1 border-t border-[var(--bg-grid)] bg-[var(--nav-bg)]/95 px-2 py-1.5 backdrop-blur-md pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden"
        >
          {renderNavigation(true)}
        </nav>
      </div>
    </div>
  );
}
