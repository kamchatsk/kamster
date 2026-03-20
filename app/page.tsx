import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import LoginButton from '@/components/LoginButton';

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session && (session as any).isAdmin) redirect('/admin');
  if (session) redirect('/scan');

  return (
    <main className="min-h-dvh bg-bg flex flex-col items-center justify-between px-5 py-10 relative overflow-hidden">

      {/* Background glow blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-amber/8 blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-amber/5 blur-[80px]" />
        <div className="absolute top-1/2 right-0 w-48 h-48 rounded-full bg-gold/5 blur-[60px]" />
      </div>

      {/* Top wordmark */}
      <div className="relative z-10 text-center">
        <p className="text-muted text-xs tracking-[0.2em] uppercase font-medium">Welcome to</p>
      </div>

      {/* Centre hero */}
      <div className="relative z-10 flex flex-col items-center gap-8 text-center max-w-xs w-full">

        {/* Vinyl record */}
        <div className="relative w-36 h-36">
          <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1e1e24] to-[#0a0a0c] border-2 border-subtle shadow-dark-lg flex items-center justify-center">
            {/* Grooves */}
            {[28, 38, 48, 58].map(r => (
              <div key={r} className="absolute rounded-full border border-white/[0.04]" style={{ width: r*2, height: r*2 }} />
            ))}
            {/* Label */}
            <div className="w-14 h-14 rounded-full bg-amber flex items-center justify-center shadow-amber z-10">
              <svg className="w-6 h-6 text-bg" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
              </svg>
            </div>
          </div>
          {/* Pulse ring */}
          <div className="absolute inset-0 rounded-full border border-amber/20 animate-pulse-ring" />
        </div>

        <div>
          <h1 className="font-display text-5xl font-bold text-text leading-none tracking-tight mb-2">
            Music<br/>
            <span className="text-amber italic">Game</span>
          </h1>
          <p className="text-muted text-sm leading-relaxed">
            Scan a card. Hear a mystery song.<br/>Guess the year, artist &amp; title.
          </p>
        </div>

        {/* How to play pills */}
        <div className="w-full space-y-2.5">
          {[
            ['📷', 'Scan the QR code on any card'],
            ['🎵', 'Listen without seeing the song info'],
            ['🎯', 'Guess year · artist · title'],
            ['🔄', 'Flip the card to reveal answers'],
          ].map(([icon, text]) => (
            <div key={text} className="flex items-center gap-3 glass rounded-2xl px-4 py-3 text-left">
              <span className="text-lg flex-shrink-0">{icon}</span>
              <span className="text-sm text-text/70">{text}</span>
            </div>
          ))}
        </div>

        <div className="w-full pt-2">
          <LoginButton />
          <p className="text-muted/60 text-xs mt-3">
            Google sign-in required to play via YouTube
          </p>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="relative z-10 h-6" />
    </main>
  );
}
