import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface QrCodeGraphicProps {
  value: string;
  size?: number;
  className?: string;
}

export function QrCodeGraphic({
  value,
  size = 180,
  className = '',
}: QrCodeGraphicProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#1b1410',
        light: '#fdf9f2',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`grid place-items-center rounded-xl bg-[#fdf9f2] text-xs text-stone-500 ${className}`}
      >
        Generating QR…
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR code for ${value}`}
      width={size}
      height={size}
      className={`rounded-xl bg-[#fdf9f2] p-1.5 ${className}`}
    />
  );
}

export async function downloadTableQrPng(value: string, filename: string) {
  const url = await QRCode.toDataURL(value, {
    width: 720,
    margin: 3,
    color: {
      dark: '#1b1410',
      light: '#fdf9f2',
    },
    errorCorrectionLevel: 'H',
  });
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
