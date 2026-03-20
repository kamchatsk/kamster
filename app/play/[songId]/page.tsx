import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import { getAdminDb } from '@/lib/firebase-admin';
import { Song } from '@/lib/types';
import MusicPlayer from './MusicPlayer';

interface Props {
  params: { songId: string };
}

export default async function PlayPage({ params }: Props) {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/');

  // Load the song server-side (never expose song details to the client component)
  const db = getAdminDb();
  const doc = await db.collection('songs').doc(params.songId).get();

  if (!doc.exists) notFound();

  const song = { id: doc.id, ...(doc.data() as Omit<Song, 'id'>) };

  // Pass ONLY the video ID — never title/artist/year to the client
  return <MusicPlayer videoId={song.videoId} songId={song.id} />;
}
