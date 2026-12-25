import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { pingHealth } from '../../services/api';
import Modal from '../../components/common/Modal';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    pingHealth();
  }, []);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter both Email / Registration ID and Password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login({ identifier, password, remember });
      toast.success(`Welcome back, ${user.name}!`);
      navigate(`/${user.role}/dashboard`, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
      toast.error(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    toast.success(`If an account exists for ${resetEmail}, password reset instructions have been sent.`);
    setResetEmail('');
    setForgotOpen(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      {/* Left Institutional Panel */}
      <div className="relative flex flex-col justify-between bg-emerald-900 px-8 py-10 text-white lg:w-5/12 lg:px-12 lg:py-14">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <GraduationCap className="h-7 w-7 text-emerald-200" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold tracking-tight">
                Government Degree College Badraga
              </p>
              <p className="text-xs text-emerald-200">
                Malakand, Khyber Pakhtunkhwa, Pakistan
              </p>
            </div>
          </div>

          <div className="mt-12 max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800/80 px-3 py-1 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-700">
              <BookOpenCheck className="h-3.5 w-3.5" />
              Official Learning Management System
            </span>
            <h1 className="font-heading mt-4 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
              Empowering Higher Education in Malakand
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-emerald-100/90">
              Access course materials, submit assignments, attempt online quizzes, track
              attendance, and view semester examination results in one unified academic portal.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-3 gap-4 border-t border-emerald-800/80 pt-6 text-xs">
          <div>
            <p className="font-heading text-lg font-bold text-white">Student</p>
            <p className="text-emerald-200">Courses & Quizzes</p>
          </div>
          <div>
            <p className="font-heading text-lg font-bold text-white">Teacher</p>
            <p className="text-emerald-200">Grading & Attendance</p>
          </div>
          <div>
            <p className="font-heading text-lg font-bold text-white">Admin</p>
            <p className="text-emerald-200">Academic Control</p>
          </div>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="font-heading text-2xl font-bold text-slate-900">
                Welcome to GDC Badraga LMS
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Sign in with your institutional email or registration ID.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-identifier"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Email or Student / Employee ID
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter email or registration ID"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setForgotOpen(true);
                  }}
                  className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? 'Signing in...' : 'Sign In to Portal'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Institutional Password"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <p className="text-sm text-slate-600">
            Enter your registered institutional email address. If your account is active, you will
            receive password reset instructions or you can contact the LMS Administrator.
          </p>
          <div>
            <label htmlFor="reset-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Institutional Email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              autoFocus
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="name@college.edu.pk"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Send Reset Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
