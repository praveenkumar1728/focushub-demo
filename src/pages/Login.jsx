import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Layers, Lock, Mail, Eye, EyeOff, Sun, Moon, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';

const inputCls =
  'w-full pl-11 pr-4 py-3 text-sm neu-input text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-700 transition';

export function Login() {
  const { login, isAuthenticated } = useAuth();
  const { users } = useData();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Already signed in → go straight to the app
  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.');
    if (!password) return setError('Enter your password.');

    setLoading(true);
    try {
      // ------------------------------------------------------------------
      // TODO (backend): replace this block with your real auth call, e.g.
      //   const user = await api.login({ email, password, remember });
      // It should resolve to a user object: { id, name, email, role, ... }
      // and throw on invalid credentials.
      // ------------------------------------------------------------------
      await new Promise((r) => setTimeout(r, 400));
      const user =
        users.find((u) => u.email?.toLowerCase() === email.trim().toLowerCase()) || users[0];
      if (!user) throw new Error('Invalid email or password.');
      // ------------------------------------------------------------------

      login(user);
      toast.success(`Welcome back, ${user.name}`);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err?.message || 'Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh neu-page flex items-center justify-center px-4 py-10 sm:p-6 relative overflow-hidden">
      {/* Soft background shapes */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle cx="700" cy="90" r="140" className="fill-indigo-200/50 dark:fill-indigo-900/30" />
        <circle cx="80" cy="540" r="170" className="fill-emerald-200/50 dark:fill-emerald-900/30" />
        <circle cx="140" cy="110" r="46" className="fill-rose-200/60 dark:fill-rose-900/30" />
        <circle cx="690" cy="520" r="30" className="fill-amber-200/70 dark:fill-amber-900/30" />
      </svg>

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="absolute top-[calc(1rem+env(safe-area-inset-top,0px))] right-4 sm:top-6 sm:right-6 z-10 w-10 h-10 flex items-center justify-center rounded-full neu-raised text-slate-600 dark:text-slate-300 active:neu-inset transition cursor-pointer"
        title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
        aria-label="Toggle theme"
      >
        {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="relative w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-300 via-indigo-400 to-emerald-400 flex items-center justify-center text-white shadow-[5px_5px_14px_var(--neu-shadow-dark),-5px_-5px_14px_var(--neu-shadow-light)] mx-auto mb-4">
            <Layers className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Welcome to Focus<span className="text-indigo-500 dark:text-indigo-300">Hub</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Sign in to manage your money, lending and learning.
          </p>
        </div>

        {/* Card */}
        <div className="neu-card rounded-[2rem] p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => toast.info('Password reset is not connected yet.')}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer select-none w-fit">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded accent-indigo-500"
              />
              Remember me
            </label>

            {error && (
              <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400 -mt-1">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" loading={loading}>
              Sign in
              {!loading && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
          FocusHub • Currency in Indian Rupees (₹)
        </p>
      </div>
    </div>
  );
}
