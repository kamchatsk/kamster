/**
 * Extracts a YouTube video ID from a YouTube or YouTube Music URL.
 *
 * Supported formats:
 *   https://www.youtube.com/watch?v=dQw4w9WgXcQ
 *   https://youtu.be/dQw4w9WgXcQ
 *   https://music.youtube.com/watch?v=dQw4w9WgXcQ
 *   https://m.youtube.com/watch?v=dQw4w9WgXcQ
 */
export function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);

    // Standard youtube.com/watch?v= and music.youtube.com/watch?v=
    if (
      parsed.hostname.includes('youtube.com') ||
      parsed.hostname.includes('music.youtube.com')
    ) {
      return parsed.searchParams.get('v');
    }

    // Shortened youtu.be/VIDEO_ID
    if (parsed.hostname === 'youtu.be') {
      return parsed.pathname.slice(1).split('?')[0] || null;
    }
  } catch {
    // Not a valid URL
  }
  return null;
}

/**
 * Builds the YouTube Music player URL from a video ID.
 * We use music.youtube.com so the experience stays in YouTube Music.
 */
export function buildYoutubeMusicUrl(videoId: string): string {
  return `https://music.youtube.com/watch?v=${videoId}`;
}

/**
 * Builds the in-app player URL that the QR code points to.
 */
export function buildPlayerUrl(songId: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${base}/play/${songId}`;
}
