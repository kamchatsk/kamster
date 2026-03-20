export interface Song {
  id: string;
  title: string;
  artist: string;
  year: number;
  youtubeUrl: string;       // Full YouTube Music or YouTube URL
  videoId: string;          // Extracted YouTube video ID
  cardNumber?: number;      // Optional card number for printing order
  createdAt: string;        // ISO timestamp
}

export type SongInput = Omit<Song, 'id' | 'videoId' | 'createdAt'>;

// Extend NextAuth session type
declare module 'next-auth' {
  interface Session {
    isAdmin?: boolean;
    accessToken?: string;
  }
}
