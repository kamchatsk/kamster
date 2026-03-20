'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-bg/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">

        {/* Wordmark */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 rounded-full bg-amber flex items-center justify-center">
            <svg className="w-4 h-4 text-bg" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
            </svg>
          </div>
          <span className="font-display font-bold text-text text-base tracking-tight">Music Game</span>
        </Link>

        {/* Nav links — admin only */}
        {(session as any)?.isAdmin && (
          <div className="flex items-center gap-1 flex-1 justify-center">
            {[
              { href: '/admin', label: 'Admin' },
              { href: '/scan',  label: 'Player' },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  pathname === href
                    ? 'bg-amber/15 text-amber'
                    : 'text-muted hover:text-text hover:bg-card'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        )}

        {/* User */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {session?.user?.image && (
            <img
              src={session.user.image}
              alt={session.user.name ?? 'User'}
              className="w-7 h-7 rounded-full ring-1 ring-border"
            />
          )}
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="text-xs text-muted hover:text-text px-2 py-1.5 rounded-lg hover:bg-card transition-colors hidden sm:block"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}
