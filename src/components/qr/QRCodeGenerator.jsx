import { QRCodeCanvas } from 'qrcode.react';
import { QR_CONFIG } from '../../lib/constants';
import { LOGO_PLACEHOLDER } from '../../assets/logo-placeholder';

export default function QRCodeGenerator({
  value,
  size = QR_CONFIG.size,
  includeLogo = true,
  logoSrc = LOGO_PLACEHOLDER,
}) {
  const logoSize = Math.round(size * QR_CONFIG.logoSizeRatio);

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
              height: logoSize,
              width: logoSize,
              excavate: true,
            }
          : undefined
      }
    />
  );
}
