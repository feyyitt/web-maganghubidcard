import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  LogIn,
  Mail,
  Lock,
  AlertCircle,
  UserPlus,
  LoaderCircle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { APP_NAME } from '../lib/constants';
import FloatingElements from '../components/ui/FloatingElements';

export default function LoginPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loginPhase, setLoginPhase] = useState('');
  const [welcomeName, setWelcomeName] = useState('');

  if (user && !loginPhase) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isSupabaseConfigured) {
      setError(
        'Konfigurasi Supabase (.env) belum diisi. Silakan atur VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.'
      );
      return;
    }

    setSubmitting(true);
    setLoginPhase('checking');
    try {
      const { user: signedInUser } = await signIn(email, password);
      let displayName =
        signedInUser?.user_metadata?.full_name ||
        signedInUser?.user_metadata?.name ||
        '';

      if (!displayName && signedInUser?.id) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', signedInUser.id)
            .maybeSingle();
          displayName = profile?.full_name || '';
        } catch {
          displayName = '';
        }
      }

      if (!displayName || displayName.includes('@')) {
        displayName = email
          .trim()
          .split('@')[0]
          .replace(/[._+-]?\d+.*$/, '')
          .replace(/[._+-]+/g, ' ');
      }

      const firstName = displayName.trim().split(/\s+/)[0] || 'Peserta';
      setWelcomeName(
        firstName.charAt(0).toLocaleUpperCase('id-ID') + firstName.slice(1)
      );
      setLoginPhase('welcome');
      await new Promise((resolve) => setTimeout(resolve, 1100));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setLoginPhase('');
      const message = err?.message || '';
      if (/invalid api key/i.test(message)) {
        setError(
          'API key Supabase di environment Vercel salah, berbeda project, atau belum memuat redeploy terbaru.'
        );
      } else if (/invalid path specified/i.test(message)) {
        setError(
          'URL Supabase tidak boleh menyertakan /rest/v1. Gunakan URL project tanpa /rest/v1, lalu redeploy.'
        );
      } else {
        setError(message || 'Email atau kata sandi salah. Silakan coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-main relative overflow-hidden flex items-center justify-center px-4 py-10">
      <FloatingElements />

      <div className="relative z-10 w-full max-w-md animate-fade-in-up">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-white/70 hover:text-cyan mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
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
              <h1 className="text-xl font-bold text-white">Masuk Peserta</h1>
              <p className="text-xs text-white/60">{APP_NAME}</p>
            </div>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-5 p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <span className="leading-relaxed">
                Login belum tersedia karena Supabase belum dikonfigurasi. Isi{' '}
                <code>VITE_SUPABASE_URL</code> dan{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> di <code>.env.local</code>,
                lalu mulai ulang server. Jangan gunakan kunci{' '}
                <code>service_role</code> di aplikasi web.
              </span>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/15 border border-red-400/30 text-red-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5">
                Email Peserta
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  disabled={!isSupabaseConfigured || submitting}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-cyan transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={!isSupabaseConfigured || submitting}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-cyan transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!isSupabaseConfigured || submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-accent text-white font-semibold text-sm shadow-lg shadow-electric-blue/25 hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{submitting ? 'Memproses...' : 'Masuk ke Dashboard'}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-white/60">
            Belum punya akun?{' '}
            <Link
              to="/signup"
              className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Daftar akun baru
            </Link>
          </p>
        </div>
      </div>

      {loginPhase && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081425]/90 px-6 backdrop-blur-md"
          role="status"
          aria-live="polite"
        >
          <div className="w-full max-w-xs text-center">
            <div className="relative mx-auto mb-7 flex h-16 w-16 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-white/15" />
              {loginPhase === 'welcome' ? (
                <CheckCircle2 className="h-12 w-12 text-[#9ed5ff] animate-fade-in-up" />
              ) : (
                <LoaderCircle className="h-12 w-12 animate-spin text-[#9ed5ff]" />
              )}
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">
              MagangHub Digital ID
            </p>
            <h2 className="mt-2 text-xl font-bold text-white">
              {loginPhase === 'welcome'
                ? `Selamat datang, ${welcomeName}`
                : 'Memeriksa akun'}
            </h2>
            <p className="mt-2 text-sm text-white/65">
              {loginPhase === 'welcome'
                ? 'Menyiapkan dashboard peserta...'
                : 'Mohon tunggu sebentar'}
            </p>
            <div className="mx-auto mt-6 h-1 w-32 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full w-1/2 animate-pulse rounded-full bg-[#9ed5ff]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
