import { QRCodeCanvas } from 'qrcode.react';
import { QR_CONFIG } from '../../lib/constants';

export default function QRCodeGenerator({
  value,
  size = QR_CONFIG.size,
  includeLogo = true,
  logoSrc = '/maganghub-logo-horizontal.png',
}) {
  const logoWidth = Math.round(size * QR_CONFIG.logoWidthRatio);
  const logoHeight = Math.round(logoWidth / QR_CONFIG.logoAspectRatio);

  return (
    <QRCodeCanvas
      value={value || 'https://maganghub-id.vercel.app'}
      size={size}
      level={QR_CONFIG.errorCorrectionLevel}
      fgColor={QR_CONFIG.fgColor}
      bgColor={QR_CONFIG.bgColor}
      marginSize={2}
      imageSettings={
        includeLogo && logoSrc
          ? {
              src: logoSrc,
              height: logoHeight,
              width: logoWidth,
              excavate: true,
            }
          : undefined
      }
    />
  );
}
