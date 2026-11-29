import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toPng } from 'html-to-image';
import {
  QrCode,
  LogOut,
  Save,
  Upload,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Download,
  Settings2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { APP_NAME, INSTITUTION_NAME } from '../lib/constants';
import usePhotoUpload from '../hooks/usePhotoUpload';
import DigitalIDCard from '../components/cards/DigitalIDCard';
import FloatingElements from '../components/ui/FloatingElements';

export default function DashboardPage() {
  const { user, profile, isCoordinator, signOut, refreshProfile } = useAuth();
  const { uploadPhoto, uploading, error: uploadError } = usePhotoUpload();
  const cardWrapperRef = useRef(null);

  const [form, setForm] = useState({
    full_name: '',
    university: '',
    major: '',
    photo_url: '',
  });
  const [saving, setSaving] = useState(false);
  const [exportingCard, setExportingCard] = useState(false);
  const [coordinatorProfiles, setCoordinatorProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [assignmentForm, setAssignmentForm] = useState({
    institution: INSTITUTION_NAME,
    internship_position: '',
    start_date: '',
    end_date: '',
    status: 'AKTIF',
  });
  const [savingAssignment, setSavingAssignment] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!isCoordinator) return;

    supabase
      .from('profiles')
      .select('id, participant_code, full_name, institution, internship_position, start_date, end_date, status')
      .order('participant_code', { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          setMessage({ type: 'error', text: error.message });
          return;
        }
        setCoordinatorProfiles(data || []);
      });
  }, [isCoordinator]);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        university: profile.university || '',
        major: profile.major || '',
        photo_url: profile.photo_url || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    if (!selectedProfileId) return;
    const selected = coordinatorProfiles.find(
      (item) => item.id === selectedProfileId
    );
    if (!selected) return;

    setAssignmentForm({
      institution: selected.institution || INSTITUTION_NAME,
      internship_position: selected.internship_position || '',
      start_date: selected.start_date || '',
      end_date: selected.end_date || '',
      status: selected.status || 'AKTIF',
    });
  }, [selectedProfileId, coordinatorProfiles]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user || !profile) return;
    setMessage({ type: '', text: '' });

    const publicUrl = await uploadPhoto(file, user.id);
    if (publicUrl) {
      setForm((prev) => ({ ...prev, photo_url: publicUrl }));
      setMessage({
        type: 'success',
        text: 'Foto berhasil diunggah. Klik Simpan Perubahan untuk menerapkan.',
      });
    }
  };

  const handleDownloadCard = async () => {
    if (!cardWrapperRef.current) return;
    setExportingCard(true);
    try {
      const dataUrl = await toPng(cardWrapperRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#0A1628',
      });
      const link = document.createElement('a');
      link.download = `id-card-${profile?.participant_code || 'maganghub'}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to export card:', err);
      setMessage({
        type: 'error',
        text: 'Gagal mengunduh gambar ID Card. Silakan coba lagi.',
      });
    } finally {
      setExportingCard(false);
    }
  };

  const handleAssignmentChange = (e) => {
    const { name, value } = e.target;
    setAssignmentForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    if (!isCoordinator || !selectedProfileId) return;

    if (
      assignmentForm.start_date &&
      assignmentForm.end_date &&
      assignmentForm.end_date < assignmentForm.start_date
    ) {
      setMessage({
        type: 'error',
        text: 'Tanggal selesai tidak boleh sebelum tanggal mulai.',
      });
      return;
    }

    setSavingAssignment(true);
    setMessage({ type: '', text: '' });
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          institution: assignmentForm.institution.trim(),
          internship_position: assignmentForm.internship_position.trim(),
          start_date: assignmentForm.start_date || null,
          end_date: assignmentForm.end_date || null,
          status: assignmentForm.status,
        })
        .eq('id', selectedProfileId);

      if (error) throw error;

      setCoordinatorProfiles((items) =>
        items.map((item) =>
          item.id === selectedProfileId
            ? { ...item, ...assignmentForm }
            : item
        )
      );
      if (selectedProfileId === user?.id) await refreshProfile();
      setMessage({
        type: 'success',
        text: 'Data penugasan peserta berhasil diperbarui.',
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err?.message || 'Gagal memperbarui data penugasan.',
      });
    } finally {
      setSavingAssignment(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          full_name: form.full_name.trim(),
          university: form.university.trim(),
          major: form.major.trim(),
          photo_url: form.photo_url || null,
        })
        .eq('id', user.id)
        .select('id')
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        throw new Error(
          'Data profil belum terdaftar di tabel profiles. Hubungi koordinator.'
        );
      }

      await refreshProfile();
      setMessage({ type: 'success', text: 'Profil berhasil diperbarui.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err?.message || 'Gagal menyimpan profil.',
      });
    } finally {
      setSaving(false);
    }
  };

  const previewProfile = {
    ...(profile || {}),
    ...form,
  };

  return (
    <div className="min-h-screen bg-gradient-main relative overflow-hidden px-4 py-8">
      <FloatingElements />

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan">
              {APP_NAME} &bull; Balai Bahasa Sulut
            </p>
            <h1 className="text-2xl font-bold text-white">
              {isCoordinator ? 'Dashboard Koordinator' : 'Dashboard Peserta'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {profile?.participant_code && (
              <Link
                to={`/id/${profile.participant_code}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass text-xs sm:text-sm font-semibold text-white hover:bg-white/15 transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-cyan" />
                <span>Kartu Publik</span>
              </Link>
            )}
            <Link
              to="/qr"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-accent text-xs sm:text-sm font-semibold text-white shadow-lg shadow-electric-blue/25 hover:opacity-95 transition-opacity"
            >
              <QrCode className="w-4 h-4" />
              <span>QR Code Anda</span>
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass text-xs sm:text-sm font-semibold text-red-300 hover:bg-red-500/15 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </header>

        {!profile && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
            <span>
              Profil belum tersedia. Setelah migrasi database diterapkan,
              profil baru akan dibuat otomatis saat peserta mendaftar.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Card Preview */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/60 mb-3">
              Pratinjau Kartu Digital
            </p>
            <div ref={cardWrapperRef} className="w-full flex justify-center">
              {profile ? (
                <DigitalIDCard profile={previewProfile} animated={true} />
              ) : (
                <div className="w-full max-w-sm min-h-105 rounded-3xl glass border border-white/20 flex flex-col items-center justify-center p-8 text-center">
                  <AlertCircle className="w-8 h-8 text-amber-300 mb-3" />
                  <p className="text-sm font-semibold text-white mb-1">
                    Kartu belum tersedia
                  </p>
                  <p className="text-xs leading-relaxed text-white/60">
                    Pratinjau akan tampil setelah koordinator membuat profil
                    peserta Anda.
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleDownloadCard}
              disabled={!profile || exportingCard}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass text-xs font-semibold text-white hover:bg-white/15 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-cyan" />
              <span>
                {exportingCard ? 'Mengunduh...' : 'Unduh Kartu ID (PNG)'}
              </span>
            </button>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-7 glass rounded-3xl p-6 sm:p-8 shadow-2xl">
            {isCoordinator && (
              <form
                onSubmit={handleAssignmentSubmit}
                className="mb-7 rounded-xl border border-cyan/25 bg-cyan/5 p-4 space-y-4"
              >
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Settings2 className="w-4 h-4 text-cyan" />
                    Kelola Data Penugasan
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/60">
                    Pilih peserta untuk mengisi posisi, periode magang, instansi, dan status.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Peserta
                  </label>
                  <select
                    value={selectedProfileId}
                    onChange={(e) => setSelectedProfileId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan"
                    disabled={savingAssignment}
                  >
                    <option value="" className="text-navy-blue">Pilih peserta</option>
                    {coordinatorProfiles.map((item) => (
                      <option key={item.id} value={item.id} className="text-navy-blue">
                        {item.participant_code} - {item.full_name || 'Nama belum diisi'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Instansi
                  </label>
                  <input
                    type="text"
                    name="institution"
                    value={assignmentForm.institution}
                    onChange={handleAssignmentChange}
                    disabled={!selectedProfileId || savingAssignment}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Posisi Magang
                  </label>
                  <input
                    type="text"
                    name="internship_position"
                    value={assignmentForm.internship_position}
                    onChange={handleAssignmentChange}
                    disabled={!selectedProfileId || savingAssignment}
                    placeholder="Contoh: Staf Humas & Media"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-cyan disabled:opacity-50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-white/80 mb-1.5">
                      Tanggal Mulai
                    </label>
                    <input
                      type="date"
                      name="start_date"
                      value={assignmentForm.start_date}
                      onChange={handleAssignmentChange}
                      disabled={!selectedProfileId || savingAssignment}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/80 mb-1.5">
                      Tanggal Selesai
                    </label>
                    <input
                      type="date"
                      name="end_date"
                      value={assignmentForm.end_date}
                      onChange={handleAssignmentChange}
                      disabled={!selectedProfileId || savingAssignment}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Status
                  </label>
                  <select
                    name="status"
                    value={assignmentForm.status}
                    onChange={handleAssignmentChange}
                    disabled={!selectedProfileId || savingAssignment}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan disabled:opacity-50"
                  >
                    <option value="AKTIF" className="text-navy-blue">AKTIF</option>
                    <option value="SELESAI" className="text-navy-blue">SELESAI</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={!selectedProfileId || savingAssignment}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-accent text-white text-sm font-semibold disabled:opacity-50 transition-opacity"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    {savingAssignment ? 'Menyimpan...' : 'Simpan Data Penugasan'}
                  </span>
                </button>
              </form>
            )}

            <h2 className="text-lg font-bold text-white mb-5">
              Edit Data Profil
            </h2>

            {(message.text || uploadError) && (
              <div
                className={`mb-5 p-3.5 rounded-xl text-xs flex items-start gap-2.5 border ${
                  message.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                    : 'bg-red-500/15 border-red-400/30 text-red-200'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                )}
                <span>{uploadError || message.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-white/80 mb-3">
                  Data penugasan dikelola koordinator
                </p>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                  <div>
                    <dt className="text-white/45">Instansi</dt>
                    <dd className="text-white/80 mt-1">{profile?.institution || INSTITUTION_NAME}</dd>
                  </div>
                  <div>
                    <dt className="text-white/45">Posisi</dt>
                    <dd className="text-white/80 mt-1">{profile?.internship_position || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-white/45">Periode</dt>
                    <dd className="text-white/80 mt-1">
                      {profile?.start_date || '-'} sampai {profile?.end_date || '-'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-white/45">Status</dt>
                    <dd className="text-white/80 mt-1">{profile?.status || '-'}</dd>
                  </div>
                </dl>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/80 mb-1.5">
                  Foto Profil (Maks 5MB &bull; JPG/PNG/WebP)
                </label>
                <label
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass text-xs font-semibold text-white transition-colors ${profile ? 'hover:bg-white/15 cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}
                >
                  <Upload className="w-4 h-4 text-cyan" />
                  <span>
                    {uploading
                      ? 'Mengunggah...'
                      : profile
                        ? 'Unggah Foto Baru'
                        : 'Profil Belum Tersedia'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                      disabled={uploading || !profile}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    required
                    disabled={!profile}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Universitas / Perguruan Tinggi
                  </label>
                  <input
                    type="text"
                    name="university"
                    value={form.university}
                    onChange={handleChange}
                    disabled={!profile}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Jurusan / Program Studi
                  </label>
                  <input
                    type="text"
                    name="major"
                    value={form.major}
                    onChange={handleChange}
                    disabled={!profile}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || !profile}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-accent text-white font-semibold text-sm shadow-lg shadow-electric-blue/25 hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
