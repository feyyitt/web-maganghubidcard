import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  AlertCircle,
  BadgeCheck,
  Building2,
  ArrowLeft,
  Calendar,
  GraduationCap,
  QrCode,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { INSTITUTION_NAME } from '../lib/constants';
import { getPublicUrl } from '../lib/supabase';
import FloatingElements from '../components/ui/FloatingElements';
import LoadingScreen from '../components/ui/LoadingScreen';

const PUBLIC_PROFILE_FIELDS =
  'participant_code, full_name, photo_url, institution, internship_position, university, major, start_date, end_date, status';

export default function PublicIDPage() {
  const { participant_code } = useParams();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const normalizedCode = participant_code?.trim().toLowerCase();

    async function fetchPublicProfile() {
      if (!normalizedCode) {
        if (isMounted) {
          setError('Kode peserta tidak valid');
          setProfile(null);
          setLoading(false);
        }
        return;
      }

      if (!isSupabaseConfigured) {
        if (isMounted) {
          setError('Database belum dikonfigurasi');
          setProfile(null);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const { data, error: fetchError } = await supabase
          .from('public_profiles')
          .select(PUBLIC_PROFILE_FIELDS)
          .eq('participant_code', normalizedCode)
          .maybeSingle();

        if (!isMounted) return;

        if (fetchError || !data) {
          setError('Peserta tidak ditemukan');
          setProfile(null);
        } else {
          setProfile(data);
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Error loading public profile:', err);
        setError('Peserta tidak ditemukan');
        setProfile(null);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchPublicProfile();

    return () => {
      isMounted = false;
    };
  }, [participant_code]);

  if (loading) {
    return <LoadingScreen />;
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gradient-main relative overflow-hidden flex items-center justify-center px-4 py-12">
        <FloatingElements />

        <div className="relative z-10 w-full max-w-md animate-fade-in-up">
          <div className="glass rounded-3xl p-8 text-center shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-red-500/15 border border-red-400/30 flex items-center justify-center mx-auto mb-5">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>

            <h1 className="text-xl font-bold text-white mb-2">
              Peserta tidak ditemukan
            </h1>
            <p className="text-sm text-white/65 mb-6 leading-relaxed">
              Kartu identitas digital dengan kode{' '}
              <span className="font-mono text-cyan">
                {participant_code || '-'}
              </span>{' '}
              tidak tersedia atau belum terdaftar.
            </p>

            <Link
              to="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-gradient-accent text-white font-semibold text-sm shadow-lg shadow-electric-blue/25 hover:opacity-95 transition-opacity"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const photoUrl = profile.photo_url
    ? getPublicUrl(profile.photo_url) || profile.photo_url
    : null;
  const isActive = profile.status === 'AKTIF';

  return (
    <div className="min-h-screen bg-gradient-main overflow-x-hidden">
      <FloatingElements />

      <main className="relative z-10 min-h-screen max-w-md mx-auto pb-8">
        <section className="relative px-5 pt-5">
          <div className="relative aspect-4/5 max-h-140 overflow-hidden rounded-b-4xl bg-white/10 shadow-2xl">
            <Link
              to="/"
              aria-label="Kembali ke beranda"
              title="Kembali ke beranda"
              className="absolute right-3 top-3 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-navy-blue shadow-lg transition-colors hover:bg-white"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={profile.full_name || 'Foto Peserta'}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-card">
                <span className="text-6xl font-bold text-white/70">
                  {(profile.full_name || 'Peserta')
                    .split(' ')
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join('')
                    .toUpperCase()}
                </span>
              </div>
            )}

            <div className="absolute left-3 top-3 z-20 flex w-57.5 items-center gap-2 text-navy-blue">
              <img
                src="/kemendikdasmen.png"
                alt="Kemendikdasmen"
                className="h-10 w-10 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold leading-tight">
                  <span className="text-[#1769aa]">Kemen</span>
                  <span className="text-[#f59e0b]">dikdasmen</span>
                </p>
                <p className="mt-0.5 text-[8px] font-bold leading-[1.15] text-navy-blue">
                  Balai Bahasa Provinsi Sulawesi Utara
                </p>
              </div>
            </div>

            <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-navy-blue via-navy-blue/95 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 px-6 pb-7 text-white">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white mb-1">
                Peserta Maganghub
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                {profile.full_name || 'Nama Peserta'}
              </h1>
              {profile.internship_position && (
                <p className="mt-2 text-sm font-medium text-white/85">
                  {profile.internship_position}
                </p>
              )}
              <p className="mt-1 text-xs text-white/75">
                MagangHub Batch 3A Angkatan II 2026
              </p>
            </div>
          </div>
        </section>

        <section className="relative mx-4 mt-4 rounded-2xl bg-white px-5 py-6 shadow-2xl animate-fade-in-up">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-navy-blue/55">
                Identitas Peserta
              </p>
              <h2 className="mt-1 text-xl font-bold text-navy-blue">
                Informasi Kartu
              </h2>
            </div>
            <QrCode className="w-6 h-6 text-royal-blue shrink-0" />
          </div>

          <div className="h-px bg-navy-blue/15 mb-5" />

          <dl className="space-y-5">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-blue/55">
                Nomor Peserta
              </dt>
              <dd className="mt-1.5 text-base font-mono font-bold text-navy-blue">
                {profile.participant_code || '-'}
              </dd>
            </div>

            <div className="flex items-start gap-3">
              <Building2 className="w-5 h-5 text-royal-blue shrink-0 mt-0.5" />
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-blue/55">
                  Instansi Magang
                </dt>
                <dd className="mt-1 text-sm font-medium leading-relaxed text-navy-blue">
                  {profile.institution || INSTITUTION_NAME}
                </dd>
              </div>
            </div>

            {profile.university && (
              <div className="flex items-start gap-3">
                <GraduationCap className="w-5 h-5 text-royal-blue shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-blue/55">
                    Perguruan Tinggi
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-navy-blue">
                    {profile.university}
                    {profile.major ? ` - ${profile.major}` : ''}
                  </dd>
                </div>
              </div>
            )}

            {(profile.start_date || profile.end_date) && (
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-royal-blue shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-blue/55">
                    Periode Magang
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-navy-blue">
                    {formatDate(profile.start_date)} - {formatDate(profile.end_date)}
                  </dd>
                </div>
              </div>
            )}

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-blue/55 mb-2">
                Status Peserta
              </p>
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-white ${isActive ? 'bg-emerald-500' : 'bg-blue-600'}`}
              >
                <BadgeCheck className="w-4 h-4" />
                {profile.status || 'AKTIF'}
              </span>
            </div>
          </dl>
        </section>

        <footer className="px-5 pt-5 text-center text-[11px] text-white/50">
          <p>Verified Digital Identity &bull; MagangHub</p>
          <p className="mt-1 text-white/40">Created by Faith Alexander, S.Kom.</p>
        </footer>
      </main>
    </div>
  );
}
