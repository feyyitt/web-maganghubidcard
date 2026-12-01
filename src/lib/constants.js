// Production domain for QR Code URLs. Prefer the configured domain; otherwise
// use the origin that is actually serving the application.
export const PRODUCTION_URL =
  import.meta.env.VITE_PRODUCTION_URL ||
  (typeof window !== 'undefined' ? window.location.origin : '');

// App constants
export const APP_NAME = 'MagangHub Digital ID';
export const INSTITUTION_NAME = 'Balai Bahasa Provinsi Sulawesi Utara';
export const BATCH_NAME = 'Batch 3';

// Status options
export const STATUS_OPTIONS = [
  { value: 'AKTIF', label: 'AKTIF', color: 'bg-emerald-500' },
  { value: 'SELESAI', label: 'SELESAI', color: 'bg-blue-500' },
];

// QR Code config
export const QR_CONFIG = {
  size: 280,
  exportSize: 1024,
  errorCorrectionLevel: 'H',
  logoWidthRatio: 0.42,
  logoAspectRatio: 4.6875,
  fgColor: '#0A1628',
  bgColor: '#FFFFFF',
};

// Default profile photo
export const DEFAULT_AVATAR =
  'data:image/svg+xml,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none">
  <rect width="200" height="200" rx="100" fill="#E8F0FE"/>
  <circle cx="100" cy="80" r="35" fill="#4169E1" opacity="0.3"/>
  <ellipse cx="100" cy="155" rx="55" ry="40" fill="#4169E1" opacity="0.2"/>
</svg>
`);
