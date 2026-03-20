'use client';

import { useState } from 'react';
import { Song } from '@/lib/types';
import { buildPlayerUrl } from '@/lib/youtube';

interface Props {
  songs: Song[];
  onDelete: (id: string) => void;
  onPrint: (ids: string[]) => void;
  printing: boolean;
}

export default function SongTable({ songs, onDelete, onPrint, printing }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState<string | null>(null);

  const toggleSelect = (id: string) =>
    setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const toggleAll = () =>
    setSelected(prev => prev.size === songs.length ? new Set() : new Set(songs.map(s => s.id)));

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this song? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await fetch(`/api/songs/${id}`, { method: 'DELETE' });
      onDelete(id);
    } finally {
      setDeleting(null);
    }
  };

  if (songs.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 rounded-full bg-card border border-border flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-muted" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
          </svg>
        </div>
        <p className="font-display font-semibold text-text mb-1">No songs yet</p>
        <p className="text-muted text-sm">Add your first song using the form above</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Bulk action bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-sm text-muted">
          {songs.length} song{songs.length !== 1 ? 's' : ''}
          {selected.size > 0 && <span className="text-amber ml-2">· {selected.size} selected</span>}
        </p>
        <div className="flex gap-2">
          {selected.size > 0 && (
            <button
              onClick={() => onPrint(Array.from(selected))}
              disabled={printing}
              className="btn-amber px-4 py-2 text-sm disabled:opacity-40"
            >
              {printing ? '⏳ Generating…' : `🖨️ Print ${selected.size}`}
            </button>
          )}
          <button
            onClick={() => onPrint(songs.map(s => s.id))}
            disabled={printing}
            className="btn-ghost px-4 py-2 text-sm disabled:opacity-40"
          >
            🖨️ Print All
          </button>
        </div>
      </div>

      {/* Mobile cards view */}
      <div className="space-y-2 sm:hidden">
        {songs.map(song => (
          <div
            key={song.id}
            onClick={() => toggleSelect(song.id)}
            className={`relative p-4 rounded-2xl border cursor-pointer transition-all ${
              selected.has(song.id)
                ? 'border-amber/50 bg-amber/5'
                : 'border-border bg-card hover:border-subtle'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                  selected.has(song.id) ? 'border-amber bg-amber' : 'border-subtle'
                }`}>
                  {selected.has(song.id) && (
                    <svg className="w-3 h-3 text-bg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                    </svg>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-text text-sm truncate">{song.title}</p>
                  <p className="text-muted text-xs">{song.artist} · {song.year}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {song.cardNumber && (
                  <span className="text-xs bg-subtle text-muted px-2 py-0.5 rounded-full">#{song.cardNumber}</span>
                )}
                <button
                  onClick={e => { e.stopPropagation(); handleDelete(song.id); }}
                  disabled={deleting === song.id}
                  className="text-muted hover:text-red-400 text-xs p-1 disabled:opacity-40 transition-colors"
                >
                  {deleting === song.id ? '…' : '✕'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden sm:block overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left">
                <input type="checkbox" checked={selected.size === songs.length}
                  onChange={toggleAll}
                  className="rounded bg-card border-border accent-amber" />
              </th>
              {['#', 'Song', 'Artist', 'Year', 'Video ID', 'Player URL', ''].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {songs.map(song => (
              <tr key={song.id} className={`transition-colors ${selected.has(song.id) ? 'bg-amber/5' : 'hover:bg-card'}`}>
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selected.has(song.id)}
                    onChange={() => toggleSelect(song.id)}
                    className="rounded bg-surface border-border accent-amber" />
                </td>
                <td className="px-4 py-3 text-muted font-mono text-xs">{song.cardNumber ?? '—'}</td>
                <td className="px-4 py-3 font-medium text-text">{song.title}</td>
                <td className="px-4 py-3 text-muted">{song.artist}</td>
                <td className="px-4 py-3 text-muted">{song.year}</td>
                <td className="px-4 py-3 font-mono text-xs text-subtle">{song.videoId}</td>
                <td className="px-4 py-3">
                  <a href={buildPlayerUrl(song.id)} target="_blank" rel="noreferrer"
                    className="text-amber hover:text-gold text-xs font-mono underline underline-offset-2">
                    /play/{song.id.slice(0, 6)}…
                  </a>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete(song.id)} disabled={deleting === song.id}
                    className="text-muted hover:text-red-400 text-xs px-2 py-1 rounded-lg hover:bg-red-400/10 transition-colors disabled:opacity-40">
                    {deleting === song.id ? '…' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
