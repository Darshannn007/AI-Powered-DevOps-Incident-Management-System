import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ShieldCheck, Lock, Mail, User, AlertCircle, ArrowRight } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ENGINEER');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(fullName, email, password, role);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to create account. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-canvas grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-[440px]">
        <Link to="/login" className="mb-7 inline-flex items-center gap-3" aria-label="APDIMS sign in">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-dark)] text-[var(--text-on-dark)]"><ShieldCheck className="h-5 w-5" /></span>
          <span className="text-lg font-semibold tracking-tight text-[var(--text)]">APDIMS</span>
          <span className="ml-1 border-l border-[var(--bg-grid)] pl-3 text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--text-muted)]">Incident operations</span>
        </Link>

        <section className="panel rounded-xl p-6 sm:p-8" aria-labelledby="register-title">
          <div className="mb-6">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">Workspace access</p>
            <h1 id="register-title" className="text-2xl font-semibold tracking-tight text-[var(--text)]">Create account</h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Set up your APDIMS engineer profile.</p>
          </div>

          {error && (
            <div role="alert" className="mb-5 flex items-start gap-2 rounded-lg border border-[var(--critical-soft)] bg-[var(--critical-soft)] p-3 text-xs font-medium text-[var(--critical)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--critical)]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="register-name" className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">Full name</label>
              <div className="relative"><User aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" /><input id="register-name" type="text" required autoComplete="name" placeholder="Your name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="minimal-input rounded-lg py-3 pl-10 pr-3 text-sm" /></div>
            </div>
            <div>
              <label htmlFor="register-email" className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">Email address</label>
              <div className="relative"><Mail aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" /><input id="register-email" type="email" required autoComplete="email" placeholder="you@company.com" value={email} onChange={(event) => setEmail(event.target.value)} className="minimal-input rounded-lg py-3 pl-10 pr-3 text-sm" /></div>
            </div>
            <div>
              <label htmlFor="register-password" className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">Password</label>
              <div className="relative"><Lock aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" /><input id="register-password" type="password" required autoComplete="new-password" placeholder="Create a password" value={password} onChange={(event) => setPassword(event.target.value)} className="minimal-input rounded-lg py-3 pl-10 pr-3 text-sm" /></div>
            </div>
            <div>
              <label htmlFor="register-role" className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">Workspace role</label>
              <select id="register-role" value={role} onChange={(event) => setRole(event.target.value)} className="minimal-input rounded-lg px-3 py-3 text-sm font-medium">
                <option value="ENGINEER">Engineer · Manage incidents</option>
                <option value="VIEWER">Viewer · Read only</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="brand-button mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:opacity-60">
              {loading ? 'Creating account…' : 'Create account'} {!loading && <ArrowRight aria-hidden="true" className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-5 border-t border-[var(--bg-grid)] pt-4 text-center text-xs text-[var(--text-muted)]">
            Already have access? <Link to="/login" className="font-semibold text-[var(--text)] underline-offset-4 hover:underline">Sign in</Link>
          </p>
        </section>
        <p className="mt-4 text-center text-[10px] font-medium text-[var(--text-muted)]">APDIMS · SRE incident response</p>
      </div>
    </main>
  );
}
