import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  QrCode,
  ShieldCheck,
  Search,
  LogIn,
  ArrowRight,
  CreditCard,
} from 'lucide-react';
import {
  APP_NAME,
  INSTITUTION_NAME,
} from '../lib/constants';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const [code, setCode] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = code.trim().toLowerCase();
    if (!trimmed) return;
    navigate(`/id/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col bg-navy-blue">
      <div
        className="absolute inset-0 bg-[url('/maganghub-group.jpg')] bg-cover bg-center"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-navy-blue/75" aria-hidden="true" />
      <div className="absolute inset-0 bg-linear-to-r from-navy-blue/90 via-navy-blue/55 to-navy-blue/35" aria-hidden="true" />

      {/* Top Navigation */}
      <nav className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-lg bg-white p-1.5 shadow-md">
            <img
              src="/maganghub-icon.png"
              alt="MagangHub"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <span className="text-sm font-bold text-white block leading-tight">
              {APP_NAME}
            </span>
            <span className="text-[11px] text-[#9ed5ff] font-medium block">
              {INSTITUTION_NAME}
            </span>
          </div>
        </Link>

        <Link
          to={user ? '/dashboard' : '/login'}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/25 bg-navy-blue/55 text-xs sm:text-sm font-semibold text-white backdrop-blur-md hover:bg-navy-blue/75 transition-colors"
        >
          <LogIn className="w-4 h-4 text-cyan" />
          <span>{user ? 'Dashboard' : 'Masuk Peserta'}</span>
        </Link>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-navy-blue/45 text-xs font-semibold text-[#cfeaff] backdrop-blur-md mb-6 animate-fade-in-up">
          <span>
            Batch 3A &bull; Program MagangHub Kemnaker
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight max-w-2xl leading-tight animate-fade-in-up">
          Identitas Digital Resmi{' '}
          <span className="text-[#9ed5ff]">
            MagangHub Balai Bahasa Provinsi Sulut
          </span>
        </h1>

        <p className="mt-4 text-sm sm:text-base text-white/85 max-w-xl leading-relaxed animate-fade-in-up">
          Verifikasi keanggotaan peserta magang di{' '}
          <span className="text-white/90 font-medium">{INSTITUTION_NAME}</span>{' '}
          secara instan melalui pemindaian QR Code atau pencarian kode peserta.
        </p>

        {/* Quick Lookup Form */}
        <form
          onSubmit={handleSearch}
          className="mt-8 w-full max-w-md rounded-lg border border-white/20 bg-navy-blue/65 p-2 flex items-center gap-2 shadow-xl backdrop-blur-md animate-fade-in-up"
        >
          <div className="pl-3 text-white/40">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Masukkan kode peserta (cth: peserta-01)"
            className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none py-2"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1769aa] text-white text-xs sm:text-sm font-semibold hover:bg-[#12578e] transition-colors cursor-pointer shrink-0"
          >
            <span>Cek ID</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Feature Cards */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full text-left">
          <div className="rounded-lg border border-white/20 bg-navy-blue/70 p-5 backdrop-blur-md">
            <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center mb-3.5">
              <CreditCard className="w-5 h-5 text-[#9ed5ff]" />
            </div>
            <h2 className="text-sm font-bold text-white mb-1">
              Kartu Digital Modern
            </h2>
            <p className="text-xs text-white/75 leading-relaxed">
              Menampilkan foto, instansi, posisi magang, perguruan tinggi, dan
              status aktif peserta.
            </p>
          </div>

          <div className="rounded-lg border border-white/20 bg-navy-blue/70 p-5 backdrop-blur-md">
            <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center mb-3.5">
              <QrCode className="w-5 h-5 text-[#9ed5ff]" />
            </div>
            <h2 className="text-sm font-bold text-white mb-1">
              QR Code Permanen
            </h2>
            <p className="text-xs text-white/75 leading-relaxed">
              Unduh QR Code resolusi standar atau HD untuk dicetak tanpa
              khawatir tautan berubah.
            </p>
          </div>

          <div className="rounded-lg border border-white/20 bg-navy-blue/70 p-5 backdrop-blur-md">
            <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center mb-3.5">
              <ShieldCheck className="w-5 h-5 text-[#9ed5ff]" />
            </div>
            <h2 className="text-sm font-bold text-white mb-1">
              Verifikasi Publik Aman
            </h2>
            <p className="text-xs text-white/75 leading-relaxed">
              Halaman publik hanya menampilkan data kartu resmi tanpa informasi
              sensitif peserta.
            </p>
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-4 py-6 text-center text-xs text-white/55">
        <p>
          &copy; {new Date().getFullYear()} {APP_NAME} &bull; {INSTITUTION_NAME}
        </p>
        <p className="mt-1 font-medium text-white/45">
          Created by Faith Alexander, S.Kom.
        </p>
      </footer>
    </div>
  );
}
