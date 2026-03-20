import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default async function ScanPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/');

  return (
    <div className="min-h-dvh bg-bg flex flex-col">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-5 py-10 relative overflow-hidden">

        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-amber/6 blur-[100px]" />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-8 text-center max-w-xs w-full">

          {/* QR icon with pulse */}
          <div className="relative">
            <div className="w-32 h-32 rounded-3xl bg-card border border-border flex items-center justify-center shadow-dark-lg">
              <svg className="w-16 h-16 text-amber" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                <rect x="5.5" y="5.5" width="3" height="3" fill="currentColor" rx="0.5"/>
                <rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                <rect x="15.5" y="5.5" width="3" height="3" fill="currentColor" rx="0.5"/>
                <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                <rect x="5.5" y="15.5" width="3" height="3" fill="currentColor" rx="0.5"/>
                <rect x="13" y="13" width="2.5" height="2.5" fill="currentColor" rx="0.3"/>
                <rect x="17" y="13" width="4" height="2.5" fill="currentColor" rx="0.3"/>
                <rect x="13" y="17" width="4" height="4" fill="currentColor" rx="0.3"/>
                <rect x="18.5" y="17" width="2.5" height="2.5" fill="currentColor" rx="0.3"/>
              </svg>
            </div>
            <div className="absolute inset-0 rounded-3xl border border-amber/30 animate-pulse-ring" />
            <div className="absolute inset-0 rounded-3xl border border-amber/15 animate-pulse-ring" style={{ animationDelay: '0.9s' }} />
          </div>

          <div>
            <h1 className="font-display text-4xl font-bold text-text tracking-tight mb-2">
              Ready to<br/>
              <span className="text-amber italic">play</span>
            </h1>
            <p className="text-muted text-sm leading-relaxed">
              Point your camera at any<br/>QR card to start a song
            </p>
          </div>

          {/* Steps */}
          <div className="w-full space-y-2">
            {[
              { icon: '📱', label: 'Scan a QR card', sub: 'Use your phone camera' },
              { icon: '🎵', label: 'Song plays instantly', sub: 'All info is hidden' },
              { icon: '🎯', label: 'Make your guesses', sub: 'Year · Artist · Title' },
              { icon: '🔄', label: 'Reveal the answer', sub: 'Flip the card to check' },
            ].map(({ icon, label, sub }, i) => (
              <div
                key={label}
                className="flex items-center gap-4 glass rounded-2xl p-4 text-left"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <span className="text-2xl flex-shrink-0 w-10 text-center">{icon}</span>
                <div>
                  <p className="text-sm font-semibold text-text">{label}</p>
                  <p className="text-xs text-muted">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
