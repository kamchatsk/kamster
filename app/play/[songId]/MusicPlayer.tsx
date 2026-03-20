'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface Props { videoId: string; songId: string; }
type State = 'loading' | 'ready' | 'playing' | 'paused' | 'stopped';

declare global {
  interface Window { YT: any; onYouTubeIframeAPIReady: () => void; }
}

export default function MusicPlayer({ videoId }: Props) {
  const router = useRouter();
  const playerRef = useRef<any>(null);
  const [state, setState] = useState<State>('loading');
  const [apiReady, setApiReady] = useState(false);

  useEffect(() => {
    if (window.YT?.Player) { setApiReady(true); return; }
    window.onYouTubeIframeAPIReady = () => setApiReady(true);
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
    return () => { window.onYouTubeIframeAPIReady = () => {}; };
  }, []);

  useEffect(() => {
    if (!apiReady) return;
    playerRef.current = new window.YT.Player('yt-player', {
      videoId,
      playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, rel: 0, showinfo: 0, playsinline: 1, origin: window.location.origin },
      events: {
        onReady: () => setState('ready'),
        onStateChange: (e: any) => {
          const YT = window.YT;
          if (e.data === YT.PlayerState.PLAYING) setState('playing');
          else if (e.data === YT.PlayerState.PAUSED) setState('paused');
          else if (e.data === YT.PlayerState.ENDED) setState('stopped');
        },
      },
    });
    return () => playerRef.current?.destroy();
  }, [apiReady, videoId]);

  const handlePlayPause = useCallback(() => {
    if (state === 'playing') playerRef.current?.pauseVideo();
    else playerRef.current?.playVideo();
  }, [state]);

  const handleStop = useCallback(() => {
    playerRef.current?.stopVideo();
    setState('stopped');
  }, []);

  const isPlaying = state === 'playing';
  const isStopped = state === 'stopped';
  const isLoading = state === 'loading';
  const isPaused  = state === 'paused';

  return (
    <div className="min-h-dvh bg-bg flex flex-col select-none relative overflow-hidden">

      {/* Hidden YouTube iframe */}
      <div className="absolute opacity-0 pointer-events-none -z-10" aria-hidden>
        <div id="yt-player" />
      </div>

      {/* Ambient glow that reacts to play state */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: isPlaying ? 1 : 0 }}
      >
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-amber/10 blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 w-48 h-48 rounded-full bg-gold/8 blur-[80px]" />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-12 pb-4">
        <button
          onClick={() => router.push('/scan')}
          className="btn-ghost w-9 h-9 flex items-center justify-center p-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <p className="text-muted text-xs tracking-[0.15em] uppercase font-medium">Now playing</p>
        <div className="w-9" />
      </div>

      {/* Main vinyl area */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-10 px-8">

        {/* Vinyl record */}
        <div className="relative">
          {/* Outer pulse rings when playing */}
          {isPlaying && (
            <>
              <div className="absolute inset-0 rounded-full border border-amber/20 animate-pulse-ring" />
              <div className="absolute inset-0 rounded-full border border-amber/10 animate-pulse-ring" style={{ animationDelay: '0.6s' }} />
            </>
          )}

          <div
            className={`relative w-60 h-60 rounded-full shadow-dark-lg transition-all duration-700 ${
              isPlaying ? 'animate-spin-slow' : ''
            }`}
            style={{
              background: 'conic-gradient(from 0deg, #1a1a20, #0e0e12, #1e1e26, #0a0a0e, #1a1a20)',
            }}
          >
            {/* Groove rings */}
            {[110, 95, 80, 65, 50].map(r => (
              <div
                key={r}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.035]"
                style={{ width: r*2, height: r*2 }}
              />
            ))}
            {/* Centre label */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center shadow-amber"
                style={{ background: 'linear-gradient(135deg, #f5a623, #e8943a)' }}
              >
                {isPlaying ? (
                  /* Equaliser */
                  <div className="flex items-end gap-0.5 h-7">
                    {[1, 1.6, 0.7, 1.4, 0.9, 1.6, 1].map((h, i) => (
                      <div
                        key={i}
                        className="w-1 rounded-full bg-bg/70"
                        style={{
                          height: `${h * 14}px`,
                          animation: `eq-bounce ${0.5 + i * 0.07}s ease-in-out ${i * 0.08}s infinite`,
                        }}
                      />
                    ))}
                  </div>
                ) : isPaused ? (
                  <svg className="w-7 h-7 text-bg/80" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                  </svg>
                ) : isLoading ? (
                  <div className="w-5 h-5 rounded-full border-2 border-bg/40 border-t-bg/80 animate-spin" />
                ) : (
                  <svg className="w-8 h-8 text-bg/80" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mystery text */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-border" />
            <p className="font-display italic text-muted text-sm">mystery song</p>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-border" />
          </div>

          {(isPlaying || isPaused) && (
            <div className="glass rounded-3xl px-6 py-4 mt-4 animate-fade-up">
              <p className="font-display text-xl font-bold text-text mb-1">What's this song?</p>
              <p className="text-muted text-sm">
                Guess the <span className="text-amber">year</span> ·{' '}
                <span className="text-amber">artist</span> ·{' '}
                <span className="text-amber">title</span>
              </p>
            </div>
          )}

          {isStopped && (
            <div className="glass rounded-3xl px-6 py-4 mt-4 animate-fade-up">
              <p className="font-display text-xl font-bold text-text mb-1">Time's up!</p>
              <p className="text-muted text-sm">Flip the card to reveal the answer</p>
            </div>
          )}

          {isLoading && (
            <p className="text-muted text-sm animate-pulse">Loading your song…</p>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="relative z-10 px-5 pb-12 pt-4 space-y-3 max-w-sm w-full mx-auto">
        {!isStopped ? (
          <>
            <button
              onClick={handlePlayPause}
              disabled={isLoading}
              className="btn-amber w-full py-5 text-[17px] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Loading…' : isPlaying ? '⏸  Pause' : '▶  Play'}
            </button>
            <button
              onClick={handleStop}
              disabled={isLoading}
              className="btn-ghost w-full py-4 text-[15px] disabled:opacity-40"
            >
              ⏹  Stop Song
            </button>
          </>
        ) : (
          <button
            onClick={() => router.push('/scan')}
            className="btn-amber w-full py-5 text-[17px]"
          >
            📷  Scan Next Card
          </button>
        )}
      </div>
    </div>
  );
}
