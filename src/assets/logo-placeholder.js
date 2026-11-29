// Placeholder logo for QR Code center
// Replace this file content with the actual Kemnaker logo
// The logo should be a square image, ideally 100x100 to 200x200 pixels

export const LOGO_PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none">
  <rect width="200" height="200" rx="24" fill="#0A1628"/>
  <rect x="8" y="8" width="184" height="184" rx="20" fill="white"/>
  <rect x="16" y="16" width="168" height="168" rx="16" fill="#0A1628"/>
  <text x="100" y="88" text-anchor="middle" fill="#00D4FF" font-family="Arial,sans-serif" font-size="32" font-weight="bold">MH</text>
  <text x="100" y="120" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-size="14" font-weight="500">Digital ID</text>
  <text x="100" y="140" text-anchor="middle" fill="#4169E1" font-family="Arial,sans-serif" font-size="11">Batch 3</text>
</svg>
`);

// To replace with actual logo:
// 1. Add the logo file (e.g., logo-kemnaker.png) to this directory
// 2. Import it: import logoUrl from './logo-kemnaker.png';
// 3. Export it: export const QR_LOGO = logoUrl;
// 4. Update QRCodeGenerator to use QR_LOGO instead of LOGO_PLACEHOLDER

export default LOGO_PLACEHOLDER;
