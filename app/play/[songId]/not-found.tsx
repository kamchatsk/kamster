import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-dvh bg-bg flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-amber/6 blur-[100px]" />
      </div>
      <div className="relative z-10">
        <div className="w-20 h-20 rounded-full bg-card border border-border flex items-center justify-center mx-auto mb-6">
          <span className="text-3xl">🎵</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-text mb-2">Song Not Found</h1>
        <p className="text-muted text-sm mb-8 max-w-xs">
          This QR code doesn't match any song in the library. The card may be outdated.
        </p>
        <Link href="/scan" className="btn-amber inline-block px-6 py-3 text-sm">
          Back to Scanner
        </Link>
      </div>
    </div>
  );
}
