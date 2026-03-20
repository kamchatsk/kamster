# 🎵 Music Game

A QR-code based music guessing game. Scan a card, hear a song, guess the year/artist/title, flip the card to check.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Auth | NextAuth.js + Google OAuth |
| Database | Firebase Firestore |
| Hosting | Vercel |
| Music | YouTube IFrame API |
| Cards | Server-rendered HTML → browser print |

---

## Setup Guide

### 1. Clone and install

```bash
git clone <your-repo>
cd music-game
npm install
```

### 2. Google Cloud Console — OAuth + YouTube API

1. Go to [https://console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (e.g. `music-game`)
3. Navigate to **APIs & Services → Library**
4. Enable **YouTube Data API v3**
5. Go to **APIs & Services → Credentials**
6. Click **Create Credentials → OAuth 2.0 Client ID**
   - Application type: **Web application**
   - Authorised redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (dev)
     - `https://YOUR_DOMAIN.vercel.app/api/auth/callback/google` (prod)
7. Copy the **Client ID** and **Client Secret**

### 3. Firebase Setup

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. **Add a Web App** — copy the firebaseConfig values
4. Go to **Firestore Database → Create database** (start in production mode)
5. Set Firestore rules (see below)
6. Go to **Project Settings → Service Accounts → Generate new private key**
   - This downloads a JSON file — keep it safe!

#### Firestore Security Rules

In the Firebase Console → Firestore → Rules, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Songs are readable by any authenticated request
    // (auth is handled by NextAuth, not Firebase Auth)
    // All writes go through the Admin SDK server-side
    match /songs/{songId} {
      allow read, write: if false; // Admin SDK bypasses these rules
    }
  }
}
```

> **Note**: Since all database access goes through Next.js API routes using the Firebase Admin SDK, Firestore client-side rules don't actually matter for this app — the Admin SDK bypasses them. The `allow read, write: if false` rule is a safe default.

### 4. Environment Variables

```bash
cp .env.local.example .env.local
```

Fill in all values in `.env.local` — see the file for detailed instructions.

### 5. Run locally

```bash
npm run dev
# Visit http://localhost:3000
```

### 6. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Or connect your GitHub repo at [vercel.com](https://vercel.com) for automatic deploys.

Add all environment variables in **Vercel Dashboard → Settings → Environment Variables**.

---

## How the Game Works

### Admin flow
1. Sign in with an admin Google account
2. Go to `/admin`
3. Add songs: paste a YouTube Music URL + enter the song title, artist, year
4. Select songs and click **Print Cards**
5. A new tab opens with print-ready cards
6. Print double-sided (flip on short edge), cut out cards
7. Each card has a QR code on the front and the answer on the back

### Player flow
1. Sign in with Google at the app URL
2. Point phone camera at QR code on a card
3. Song plays instantly — all info is hidden
4. Guess the year, artist and song name
5. Tap **Stop Song** when done guessing
6. Flip the card to reveal the answer
7. Tap **Scan Next Card** for the next round

---

## Project Structure

```
music-game/
├── app/
│   ├── layout.tsx              # Root layout + session provider
│   ├── page.tsx                # Login / home page
│   ├── scan/page.tsx           # "Ready to scan" screen
│   ├── admin/
│   │   ├── page.tsx            # Admin guard (server)
│   │   └── AdminDashboard.tsx  # Admin UI (client)
│   ├── play/[songId]/
│   │   ├── page.tsx            # Song loader (server)
│   │   ├── MusicPlayer.tsx     # Audio player UI (client)
│   │   └── not-found.tsx       # 404 for bad song IDs
│   └── api/
│       ├── auth/[...nextauth]/ # Google OAuth handler
│       ├── songs/              # CRUD for songs
│       └── generate-pdf/       # Print card HTML generator
├── components/
│   ├── LoginButton.tsx
│   ├── Navbar.tsx
│   ├── SessionProvider.tsx
│   ├── SongForm.tsx
│   └── SongTable.tsx
├── lib/
│   ├── auth.ts                 # NextAuth config
│   ├── firebase.ts             # Firestore client
│   ├── firebase-admin.ts       # Firestore Admin SDK
│   ├── types.ts                # Shared TypeScript types
│   └── youtube.ts              # Video ID extraction utils
├── .env.local.example          # Environment variable template
├── vercel.json                 # Vercel deployment config
└── README.md
```

---

## Security Notes

- Song metadata (title, artist, year) is **never sent to the player's browser** — only the video ID is passed to the client, and even that is only used to initialise the hidden iframe
- The YouTube IFrame is rendered with `opacity: 0` and `pointer-events: none` — only audio plays
- Admin routes are protected server-side by checking the Google email against `ADMIN_EMAILS`
- All database writes go through authenticated API routes

---

## Customisation

- **Card size**: Edit the CSS in `/api/generate-pdf/route.ts` (`aspect-ratio: 85 / 55` for credit-card size)
- **Cards per page**: Change `grid-template-columns: repeat(4, 1fr)` in the PDF route
- **Player theme**: Edit `/app/play/[songId]/MusicPlayer.tsx`
