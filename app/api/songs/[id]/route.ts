import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAdminDb } from '@/lib/firebase-admin';
import { extractVideoId } from '@/lib/youtube';

type Params = { params: { id: string } };

// ── GET /api/songs/[id] ───────────────────────────────────────────────────────
export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getAdminDb();
  const doc = await db.collection('songs').doc(params.id).get();

  if (!doc.exists) {
    return NextResponse.json({ error: 'Song not found' }, { status: 404 });
  }

  return NextResponse.json({ id: doc.id, ...doc.data() });
}

// ── PATCH /api/songs/[id] ─────────────────────────────────────────────────────
export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session || !(session as any).isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();

  // Re-extract video ID if URL changed
  if (body.youtubeUrl) {
    const videoId = extractVideoId(body.youtubeUrl);
    if (!videoId) {
      return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
    }
    body.videoId = videoId;
  }

  const db = getAdminDb();
  await db.collection('songs').doc(params.id).update(body);

  return NextResponse.json({ success: true });
}

// ── DELETE /api/songs/[id] ────────────────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session || !(session as any).isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = getAdminDb();
  await db.collection('songs').doc(params.id).delete();

  return NextResponse.json({ success: true });
}
