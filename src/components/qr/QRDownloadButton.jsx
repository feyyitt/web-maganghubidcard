import { useRef } from 'react';
import { Download } from 'lucide-react';
import { QR_CONFIG } from '../../lib/constants';
import QRCodeGenerator from './QRCodeGenerator';

export default function QRDownloadButton({
  qrRef,
  url,
  size = QR_CONFIG.size,
  variant = 'primary',
  label = 'Download PNG',
  filename = 'maganghub-qr.png',
}) {
  const hiddenQrRef = useRef(null);

  const handleDownload = () => {
    const targetContainer =
      url && size !== QR_CONFIG.size ? hiddenQrRef.current : qrRef?.current;
    const canvas =
      targetContainer?.querySelector('canvas') ||
      hiddenQrRef.current?.querySelector('canvas');

    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const variantClass =
    variant === 'primary'
      ? 'bg-gradient-accent text-white shadow-lg shadow-electric-blue/25 hover:opacity-95'
      : 'glass text-white hover:bg-white/15';

  return (
    <>
      <button
        type="button"
        onClick={handleDownload}
        className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${variantClass}`}
      >
        <Download className="w-4 h-4" />
        <span>{label}</span>
      </button>

      {url && (
        <div ref={hiddenQrRef} className="hidden" aria-hidden="true">
          <QRCodeGenerator value={url} size={size} />
        </div>
      )}
    </>
  );
}
