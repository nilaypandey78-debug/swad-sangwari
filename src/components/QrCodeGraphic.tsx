import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface QrCodeGraphicProps {
  value: string;
  size?: number;
  className?: string;
}

export interface PrintableTableCardOptions {
  url: string;
  tableId: string;
  tableLabel: string;
  zone?: string;
  capacity?: number;
  diningCode?: string;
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
      errorCorrectionLevel: 'H',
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

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function loadImageSafe(src: string, timeoutMs = 2000): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), timeoutMs);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function downloadTableQrPng(value: string, filename: string) {
  const url = await QRCode.toDataURL(value, {
    width: 900,
    margin: 3,
    color: {
      dark: '#1b1410',
      light: '#fdf9f2',
    },
    errorCorrectionLevel: 'H',
  });
  triggerDownload(url, filename);
}

export async function renderPrintableTableCardCanvas(
  opts: PrintableTableCardOptions,
  preloadedLogo?: HTMLImageElement | null
): Promise<HTMLCanvasElement> {
  const width = 1200;
  const height = 1680;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Warm cream card base
  ctx.fillStyle = '#fdf9f2';
  ctx.fillRect(0, 0, width, height);

  // Top & bottom subtle warm accent bands
  ctx.fillStyle = '#1b1410';
  ctx.fillRect(0, 0, width, 16);
  ctx.fillRect(0, height - 16, width, 16);

  // Outer classic border & inner hairline gold border
  ctx.strokeStyle = '#1b1410';
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 34);
  ctx.stroke();

  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 60, 60, width - 120, height - 120, 26);
  ctx.stroke();

  // Brand crest logo (cropped circle)
  const logo =
    preloadedLogo !== undefined
      ? preloadedLogo
      : await loadImageSafe('/assets/aistudio/Screenshot_2026-12-13_122017_976c9283.png');

  const crestY = 148;
  const crestRadius = 62;
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, crestY, crestRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const scale = 1.07;
    const drawSize = crestRadius * 2 * scale;
    ctx.drawImage(
      logo,
      width / 2 - drawSize / 2,
      crestY - drawSize / 2,
      drawSize,
      drawSize
    );
    ctx.restore();

    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(width / 2, crestY, crestRadius + 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Restaurant brand header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8b5e00';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('SWAD SANGWARI', width / 2, 248);

  ctx.fillStyle = '#5c4d42';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('FAMILY RESTAURANT & SWEETS · NAVA RAIPUR', width / 2, 280);

  // Decorative divider
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 220, 306);
  ctx.lineTo(width / 2 + 220, 306);
  ctx.stroke();

  // Table label & zone/seats
  ctx.fillStyle = '#1b1410';
  ctx.font = '700 76px Georgia, serif';
  ctx.fillText(opts.tableLabel, width / 2, 392);

  const subMeta = [
    opts.zone,
    typeof opts.capacity === 'number' ? `${opts.capacity} Seats` : undefined,
    '100% Pure Vegetarian',
  ]
    .filter(Boolean)
    .join(' · ');

  ctx.fillStyle = '#6e5c4f';
  ctx.font = '500 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(subMeta, width / 2, 434);

  // QR Frame Box
  const qrBoxSize = 780;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = 482;

  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 28);
  ctx.fill();

  ctx.strokeStyle = '#1b1410';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 28);
  ctx.stroke();

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, opts.url, {
    width: qrBoxSize - 64,
    margin: 2,
    color: {
      dark: '#1b1410',
      light: '#ffffff',
    },
    errorCorrectionLevel: 'H',
  });
  ctx.drawImage(qrCanvas, qrBoxX + 32, qrBoxY + 32);

  // Scan Callout
  ctx.fillStyle = '#1b1410';
  ctx.font = '700 32px system-ui, -apple-system, sans-serif';
  ctx.fillText('SCAN WITH PHONE CAMERA TO ORDER', width / 2, 1344);

  ctx.fillStyle = '#5c4d42';
  ctx.font = '500 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Instant Menu · Soup & Dish Customization · Live Kitchen Status',
    width / 2,
    1388
  );

  // Optional Table Card Code badge
  if (opts.diningCode) {
    const badgeW = 470;
    const badgeH = 68;
    const badgeX = (width - badgeW) / 2;
    const badgeY = 1428;
    ctx.fillStyle = '#1b1410';
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 16);
    ctx.fill();

    ctx.fillStyle = '#f5d06b';
    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      `TABLE CARD CODE: ${opts.diningCode}`,
      width / 2,
      badgeY + 44
    );
  }

  // Footer URL
  ctx.fillStyle = '#8b7a6d';
  ctx.font = '500 18px ui-monospace, SFMono-Regular, monospace';
  const shortUrl =
    opts.url.length > 68 ? `${opts.url.slice(0, 65)}...` : opts.url;
  ctx.fillText(shortUrl, width / 2, 1554);

  return canvas;
}

export async function downloadPrintableTableCardPng(
  opts: PrintableTableCardOptions
) {
  const canvas = await renderPrintableTableCardCanvas(opts);
  const safeId = opts.tableId.toLowerCase().replace(/[^a-z0-9_-]/g, '-');
  triggerDownload(
    canvas.toDataURL('image/png'),
    `swad-sangwari-${safeId}-print-card.png`
  );
}

export async function downloadAllTablesQrSheetPng(
  cards: PrintableTableCardOptions[]
): Promise<number> {
  if (cards.length === 0) return 0;

  const logo = await loadImageSafe(
    '/assets/aistudio/Screenshot_2026-12-13_122017_976c9283.png'
  );

  // A4 @ 200 DPI (1654 x 2339), 2x2 grid = 4 large, ultra-sharp table tent cards per sheet
  const sheetW = 1654;
  const sheetH = 2339;
  const cardsPerPage = 4;
  const totalPages = Math.ceil(cards.length / cardsPerPage);
  const marginX = 68;
  const headerH = 115;
  const gap = 36;
  const cardW = Math.floor((sheetW - marginX * 2 - gap) / 2);
  const cardH = Math.floor(cardW * (1680 / 1200));

  for (let page = 0; page < totalPages; page++) {
    const sheet = document.createElement('canvas');
    sheet.width = sheetW;
    sheet.height = sheetH;
    const ctx = sheet.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sheetW, sheetH);

    // Sheet Header
    ctx.fillStyle = '#1b1410';
    ctx.font = '700 30px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Swad Sangwari — Printable Table QR Sheet', marginX, 64);

    ctx.fillStyle = '#5c4d42';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      `Page ${page + 1} of ${totalPages} · Cut along dashed lines`,
      sheetW - marginX,
      64
    );

    ctx.strokeStyle = '#d6cfc7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(marginX, 88);
    ctx.lineTo(sheetW - marginX, 88);
    ctx.stroke();

    const slice = cards.slice(page * cardsPerPage, (page + 1) * cardsPerPage);
    for (let i = 0; i < slice.length; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = marginX + col * (cardW + gap);
      const y = headerH + row * (cardH + gap);

      const cardCanvas = await renderPrintableTableCardCanvas(slice[i], logo);
      ctx.drawImage(cardCanvas, x, y, cardW, cardH);

      // Dashed cut guide around each table card
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = '#9a8f85';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 6, y - 6, cardW + 12, cardH + 12);
      ctx.restore();
    }

    const suffix = totalPages > 1 ? `-page-${page + 1}` : '';
    triggerDownload(
      sheet.toDataURL('image/png'),
      `swad-sangwari-printable-qr-sheet${suffix}.png`
    );

    if (page < totalPages - 1) {
      await new Promise((r) => window.setTimeout(r, 250));
    }
  }

  return totalPages;
}
