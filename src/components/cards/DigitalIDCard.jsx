import { useState } from 'react';
import {
  Building2,
  GraduationCap,
  Calendar,
  Briefcase,
  BadgeCheck,
} from 'lucide-react';
import {
  APP_NAME,
  BATCH_NAME,
  DEFAULT_AVATAR,
  INSTITUTION_NAME,
  STATUS_OPTIONS,
} from '../../lib/constants';
import { getPublicUrl } from '../../lib/supabase';

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function DigitalIDCard({ profile, animated = false }) {
  const [imgError, setImgError] = useState(false);

  if (!profile) return null;

  const statusConfig =
    STATUS_OPTIONS.find((item) => item.value === profile.status) ||
    STATUS_OPTIONS[0];

  const resolvedPhoto =
    !imgError && profile.photo_url
      ? getPublicUrl(profile.photo_url) || profile.photo_url
      : DEFAULT_AVATAR;

  const isExternalPhoto =
    typeof resolvedPhoto === 'string' && resolvedPhoto.startsWith('http');

  return (
    <div
      className={`w-full max-w-sm rounded-3xl overflow-hidden glass shadow-2xl border border-white/20 ${animated ? 'hover-lift animate-scale-in' : ''
        }`}
    >
      {/* Top gradient banner */}
      <div className="bg-gradient-card px-6 pt-6 pb-14 relative">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/90">
              {APP_NAME}
            </p>
            <p className="text-[11px] text-white/80 font-medium">
              {BATCH_NAME} &bull; Balai Bahasa Sulut
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold text-white shadow-sm ${statusConfig.color}`}
          >
            <BadgeCheck className="w-3.5 h-3.5" />
            {statusConfig.label}
          </span>
        </div>
      </div>

      {/* Avatar overlapping banner */}
      <div className="px-6 pb-6 -mt-11 relative z-10">
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full p-1 bg-navy-blue shadow-xl ring-2 ring-cyan/60">
            <img
              src={resolvedPhoto}
              alt={profile.full_name || 'Foto Peserta'}
              crossOrigin={isExternalPhoto ? 'anonymous' : undefined}
              onError={() => setImgError(true)}
              className="w-full h-full rounded-full object-cover bg-soft-blue"
            />
          </div>

          <span className="mt-3 inline-block px-3 py-0.5 rounded-full bg-cyan/15 border border-cyan/30 text-cyan font-mono text-xs font-semibold">
            {profile.participant_code || '-'}
          </span>

          <h2 className="mt-2.5 text-xl font-bold text-white leading-snug">
            {profile.full_name || 'Nama Peserta'}
          </h2>

          {profile.internship_position && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-cyan">
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              <span>{profile.internship_position}</span>
            </p>
          )}
        </div>

        {/* Details list */}
        <div className="mt-5 space-y-3 pt-5 border-t border-white/10 text-left">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
              <Building2 className="w-4 h-4 text-cyan" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">
                Instansi Magang
              </p>
              <p className="text-sm text-white font-medium wrap-break-word">
                {profile.institution || INSTITUTION_NAME}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
              <GraduationCap className="w-4 h-4 text-cyan" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">
                Perguruan Tinggi &amp; Jurusan
              </p>
              <p className="text-sm text-white font-medium wrap-break-word">
                {profile.university || '-'}
              </p>
              {profile.major && (
                <p className="text-xs text-white/65">{profile.major}</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
              <Calendar className="w-4 h-4 text-cyan" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">
                Periode Magang
              </p>
              <p className="text-sm text-white font-medium">
                {formatDate(profile.start_date)} &ndash;{' '}
                {formatDate(profile.end_date)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
