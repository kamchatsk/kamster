import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAdminDb } from '@/lib/firebase-admin';
import { extractVideoId } from '@/lib/youtube';
import { Song, SongInput } from '@/lib/types';

// ── GET /api/songs ────────────────────────────────────────────────────────────
// Returns all songs. Requires login (not just admin) so the player page
// can verify the song exists.
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getAdminDb();
  const snapshot = await db.collection('songs').orderBy('createdAt', 'desc').get();

  const songs: Song[] = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<Song, 'id'>),
  }));

  return NextResponse.json(songs);
}

// ── POST /api/songs ───────────────────────────────────────────────────────────
// Creates a new song. Admin only.
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !(session as any).isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body: SongInput = await req.json();
  const { title, artist, year, youtubeUrl, cardNumber } = body;

  if (!title || !artist || !year || !youtubeUrl) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const videoId = extractVideoId(youtubeUrl);
  if (!videoId) {
    return NextResponse.json(
      { error: 'Invalid YouTube URL — could not extract video ID' },
      { status: 400 }
    );
  }

  const db = getAdminDb();
  const docRef = await db.collection('songs').add({
    title,
    artist,
    year,
    youtubeUrl,
    videoId,
    cardNumber: cardNumber ?? null,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ id: docRef.id }, { status: 201 });
}
