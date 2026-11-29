import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  QrCode,
  ExternalLink,
  Printer,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import QRCodeGenerator from '../components/qr/QRCodeGenerator';
import QRDownloadButton from '../components/qr/QRDownloadButton';
import { PRODUCTION_URL } from '../lib/constants';
import FloatingElements from '../components/ui/FloatingElements';

export default function QRCodePage() {
  const { profile } = useAuth();
  const qrRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const participantCode = profile?.participant_code || '';
  const publicUrl = participantCode
    ? `${PRODUCTION_URL}/id/${encodeURIComponent(participantCode)}`
    : '';

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-main relative overflow-hidden px-4 py-8 sm:py-12">
      <div className="print:hidden">
        <FloatingElements />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto">
        {/* Top Bar */}
        <header className="flex items-center justify-between mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="w-10 h-10 rounded-xl glass flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 transition-colors"
              aria-label="Kembali ke Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <QrCode className="w-5 h-5 text-cyan" />
                <span>QR Code Anda</span>
              </h1>
              {profile?.full_name && (
                <p className="text-xs text-white/60 mt-0.5">
                  {profile.full_name} &bull; {participantCode}
                </p>
              )}
            </div>
          </div>
        </header>

        {/* Main Glass Card */}
        <div className="glass rounded-3xl p-6 sm:p-8 shadow-2xl animate-fade-in-up">
          {!participantCode ? (
            <div className="py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-7 h-7 text-amber-300" />
              </div>
              <h2 className="text-lg font-bold text-white mb-2">
                Kode Peserta Belum Tersedia
              </h2>
              <p className="text-xs text-white/70 max-w-sm mx-auto leading-relaxed mb-5">
                Profil Anda belum memiliki <code>participant_code</code> di
                database Supabase. Hubungi koordinator untuk mengaktifkan kode
                peserta Anda.
              </p>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-accent text-white text-xs font-semibold"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          ) : (
            <>
              {/* 1. QR Code Display */}
              <div className="flex flex-col items-center">
                <div
                  ref={qrRef}
                  className="bg-white p-5 rounded-2xl shadow-xl inline-flex items-center justify-center"
                >
                  <QRCodeGenerator value={publicUrl} size={280} />
                </div>

                {/* 2. Info Section */}
                <div className="mt-6 text-center max-w-md w-full">
                  <p className="text-sm text-white/85 font-medium mb-3">
                    Pindai QR Code ini untuk melihat kartu identitas digital Anda
                  </p>

                  <div className="glass rounded-xl px-4 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-cyan truncate">
                      {publicUrl}
                    </span>
                    <div className="flex items-center gap-2 shrink-0 print:hidden">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-white/75 hover:text-cyan transition-colors cursor-pointer"
                        title="Salin tautan"
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <a
                        href={publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-white/80 hover:text-cyan transition-colors"
                      >
                        <span>Buka</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* 3. Action Buttons */}
                <div className="mt-7 w-full print:hidden">
                  <div className="flex items-center justify-center gap-1.5 text-xs text-white/50 uppercase tracking-wider font-semibold mb-3">
                    <Download className="w-3.5 h-3.5 text-cyan" />
                    <span>Unduh &amp; Cetak</span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                    <QRDownloadButton
                      qrRef={qrRef}
                      url={publicUrl}
                      size={280}
                      variant="primary"
                      label="Download PNG"
                      filename={`qr-${participantCode}.png`}
                    />
                    <QRDownloadButton
                      qrRef={qrRef}
                      url={publicUrl}
                      size={1024}
                      variant="secondary"
                      label="Download HD"
                      filename={`qr-${participantCode}-hd.png`}
                    />
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl glass text-white font-semibold text-sm hover:bg-white/15 transition-colors cursor-pointer"
                    >
                      <Printer className="w-4 h-4 text-cyan" />
                      <span>Cetak</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. Instructions */}
              <div className="mt-8 pt-6 border-t border-white/10 print:hidden">
                <h2 className="text-sm font-semibold text-white mb-3">
                  Panduan Penggunaan QR Code
                </h2>
                <ul className="space-y-2 text-xs text-white/70 leading-relaxed list-disc list-inside">
                  <li>
                    Simpan gambar QR Code atau cetak untuk ditempel pada ID Card
                    fisik, portofolio, maupun CV Anda.
                  </li>
                  <li>
                    Pastikan menggunakan versi{' '}
                    <strong className="text-white/90">Download HD</strong> jika
                    QR Code akan dicetak dalam ukuran besar agar tetap tajam.
                  </li>
                  <li>QR Code tidak berubah meskipun profil diperbarui</li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
