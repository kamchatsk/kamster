import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAdminDb } from '@/lib/firebase-admin';
import { Song } from '@/lib/types';
import { buildPlayerUrl } from '@/lib/youtube';
import QRCode from 'qrcode';

// ── POST /api/generate-pdf ────────────────────────────────────────────────────
// Accepts an array of song IDs and returns a printable HTML page.
// We use HTML-to-print rather than a PDF library to avoid server-side
// canvas/font issues in serverless environments.
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !(session as any).isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { songIds }: { songIds: string[] } = await req.json();
  if (!songIds?.length) {
    return NextResponse.json({ error: 'No song IDs provided' }, { status: 400 });
  }

  const db = getAdminDb();

  // Fetch all requested songs
  const songs: Song[] = [];
  for (const id of songIds) {
    const doc = await db.collection('songs').doc(id).get();
    if (doc.exists) {
      songs.push({ id: doc.id, ...(doc.data() as Omit<Song, 'id'>) });
    }
  }

  // Generate QR code data URLs for each song
  const qrDataUrls: Record<string, string> = {};
  for (const song of songs) {
    const url = buildPlayerUrl(song.id);
    qrDataUrls[song.id] = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
    });
  }

  // Build an HTML print page
  // Cards are 85mm x 55mm (standard playing card / credit card size)
  // Front: QR code + card number
  // Back:  Song info (year, artist, title)
  const cardsHtml = songs
    .map((song, i) => {
      const cardNum = song.cardNumber ?? i + 1;
      return `
      <!-- FRONT -->
      <div class="card front">
        <div class="card-number">#${cardNum}</div>
        <img class="qr" src="${qrDataUrls[song.id]}" alt="QR Code" />
        <p class="scan-hint">Scan to play</p>
      </div>

      <!-- BACK -->
      <div class="card back">
        <div class="card-number">#${cardNum}</div>
        <div class="answer-block">
          <div class="answer-row">
            <span class="label">YEAR</span>
            <span class="value">${song.year}</span>
          </div>
          <div class="answer-row">
            <span class="label">ARTIST</span>
            <span class="value">${song.artist}</span>
          </div>
          <div class="answer-row">
            <span class="label">SONG</span>
            <span class="value">${song.title}</span>
          </div>
        </div>
      </div>
    `;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Music Game Cards</title>
  <style>
    @page { size: A4; margin: 10mm; }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      background: #fff;
    }

    h1.page-title {
      text-align: center;
      font-size: 14pt;
      margin: 8mm 0 4mm;
      color: #333;
    }

    .instructions {
      text-align: center;
      font-size: 9pt;
      color: #666;
      margin-bottom: 6mm;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4mm;
    }

    .card {
      width: 100%;
      aspect-ratio: 85 / 55;
      border: 1px solid #ccc;
      border-radius: 4mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3mm;
      position: relative;
      page-break-inside: avoid;
    }

    .card-number {
      position: absolute;
      top: 2mm;
      left: 3mm;
      font-size: 7pt;
      color: #999;
      font-weight: bold;
    }

    /* FRONT styles */
    .front { background: #fff; }

    .front .qr {
      width: 70%;
      height: auto;
    }

    .scan-hint {
      font-size: 7pt;
      color: #666;
      margin-top: 1mm;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    /* BACK styles */
    .back {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: #fff;
    }

    .answer-block {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 1.5mm;
      padding: 0 2mm;
    }

    .answer-row {
      display: flex;
      flex-direction: column;
    }

    .label {
      font-size: 5.5pt;
      color: #a0a8cc;
      letter-spacing: 1px;
      text-transform: uppercase;
      font-weight: bold;
    }

    .value {
      font-size: 9pt;
      font-weight: 600;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .print-btn {
      display: block;
      margin: 8mm auto;
      padding: 3mm 8mm;
      background: #4f6ef7;
      color: white;
      border: none;
      border-radius: 3mm;
      font-size: 11pt;
      cursor: pointer;
    }

    @media print {
      .print-btn { display: none; }
      .page-title { display: none; }
      .instructions { display: none; }
    }
  </style>
</head>
<body>
  <h1 class="page-title">🎵 Music Game Cards</h1>
  <p class="instructions">
    Print double-sided (flip on short edge) so fronts and backs align.
    Cut along card borders. Each card's QR front matches its answer back.
  </p>
  <button class="print-btn" onclick="window.print()">🖨️ Print Cards</button>
  <div class="grid">
    ${cardsHtml}
  </div>
  <script>
    // Auto-trigger print dialog when opened directly
    // window.onload = () => window.print();
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    },
  });
}
