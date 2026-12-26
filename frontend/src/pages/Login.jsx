import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowRight, ChevronDown, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('darshan@apdims.com');
  const [password, setPassword] = useState('darshan123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const signIn = async (accountEmail, accountPassword) => {
    setLoading(true);
    setError('');
    try {
      await login(accountEmail, accountPassword);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to sign in. Check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await signIn(email, password);
  };

  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    await signIn(demoEmail, demoPassword);
  };

  return (
    <main className="app-canvas grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-[420px]">
        <Link to="/login" className="mb-7 inline-flex items-center gap-3" aria-label="APDIMS sign in">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--surface-dark)] text-[var(--text-on-dark)]"><ShieldCheck className="h-5 w-5" /></span>
          <span className="text-lg font-semibold tracking-tight text-[var(--text)]">APDIMS</span>
          <span className="ml-1 border-l border-[var(--bg-grid)] pl-3 text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--text-muted)]">Incident operations</span>
        </Link>

        <section className="panel rounded-xl p-6 sm:p-8" aria-labelledby="login-title">
          <div className="mb-6">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">Workspace access</p>
            <h1 id="login-title" className="text-2xl font-semibold tracking-tight text-[var(--text)]">Sign in</h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Continue to your incident operations workspace.</p>
          </div>

          {error && (
            <div role="alert" className="mb-5 flex items-start gap-2 rounded-lg border border-[var(--critical-soft)] bg-[var(--critical-soft)] p-3 text-xs font-medium text-[var(--critical)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--critical)]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">Email address</label>
              <div className="relative">
                <Mail aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input id="login-email" type="email" required autoComplete="username" placeholder="you@company.com" value={email} onChange={(event) => setEmail(event.target.value)} className="minimal-input rounded-lg py-3 pl-10 pr-3 text-sm" />
              </div>
            </div>
            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">Password</label>
              <div className="relative">
                <Lock aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input id="login-password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} className="minimal-input rounded-lg py-3 pl-10 pr-12 text-sm" />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--text)]"
                >
                  {showPassword ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="brand-button mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:opacity-60">
              {loading ? 'Signing in…' : 'Continue'} {!loading && <ArrowRight aria-hidden="true" className="h-4 w-4" />}
            </button>
          </form>

          <details className="group mt-5 border-t border-[var(--bg-grid)] pt-4">
            <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-[var(--text-muted)] [&::-webkit-details-marker]:hidden">
              Use a demo account <ChevronDown aria-hidden="true" className="h-4 w-4 text-[var(--text-muted)] transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => handleDemoLogin('darshan@apdims.com', 'darshan123')} disabled={loading} className="rounded-lg border border-[var(--text)] bg-transparent px-3 py-2.5 text-xs font-semibold text-[var(--text)] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-60">Admin · Darshan</button>
              <button type="button" onClick={() => handleDemoLogin('mayur@apdims.com', 'mayur123')} disabled={loading} className="rounded-lg border border-[var(--text)] bg-transparent px-3 py-2.5 text-xs font-semibold text-[var(--text)] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-60">SRE engineer</button>
            </div>
          </details>

          <p className="mt-5 border-t border-[var(--bg-grid)] pt-4 text-center text-xs text-[var(--text-muted)]">
            New to APDIMS? <Link to="/register" className="font-semibold text-[var(--text)] underline-offset-4 hover:underline">Create an account</Link>
          </p>
        </section>
        <p className="mt-4 text-center text-[10px] font-medium text-[var(--text-muted)]">APDIMS · SRE incident response</p>
      </div>
    </main>
  );
}
