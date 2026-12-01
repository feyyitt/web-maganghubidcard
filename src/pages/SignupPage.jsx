import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Mail,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { APP_NAME } from '../lib/constants';
import FloatingElements from '../components/ui/FloatingElements';

export default function SignupPage() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmationPending, setConfirmationPending] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { session } = await signUp(
        email.trim(),
        password,
        fullName
      );
      if (session) {
        navigate('/dashboard', { replace: true });
      } else {
        setConfirmationPending(true);
      }
    } catch (err) {
      const message = err?.message || '';
      setError(message || 'Pendaftaran gagal. Periksa data dan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-main relative overflow-hidden flex items-center justify-center px-4 py-10">
      <FloatingElements />

      <div className="relative z-10 w-full max-w-md animate-fade-in-up">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-xs font-semibold text-white/70 hover:text-cyan mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Login</span>
        </Link>

        <div className="glass rounded-3xl p-7 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-white p-1.5 shadow-md">
              <img
                src="/maganghub-icon.png"
                alt="MagangHub"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Daftar Peserta</h1>
              <p className="text-xs text-white/60">{APP_NAME}</p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-5 p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <span>
                Supabase belum dikonfigurasi. Isi variabel Supabase di{' '}
                <code>.env.local</code>, lalu mulai ulang server.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/15 border border-red-400/30 text-red-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {confirmationPending ? (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-4 text-emerald-100 text-sm flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-300" />
              <div>
                <p className="font-semibold">Pendaftaran diterima</p>
                <p className="text-xs text-emerald-100/80 mt-1 leading-relaxed">
                  Periksa email Anda untuk mengonfirmasi akun. Setelah itu,
                  masuk menggunakan email dan kata sandi yang baru dibuat.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-semibold text-white/80 mb-1.5"
                >
                  Nama Lengkap
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={120}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  disabled={!isSupabaseConfigured || submitting}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-cyan disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold text-white/80 mb-1.5"
                >
                  Email Peserta
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@email.com"
                    disabled={!isSupabaseConfigured || submitting}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-cyan disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-semibold text-white/80 mb-1.5"
                >
                  Kata Sandi (minimal 8 karakter)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={!isSupabaseConfigured || submitting}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan disabled:opacity-50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!isSupabaseConfigured || submitting}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-accent text-white font-semibold text-sm shadow-lg shadow-electric-blue/25 hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{submitting ? 'Mendaftarkan...' : 'Buat Akun'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
