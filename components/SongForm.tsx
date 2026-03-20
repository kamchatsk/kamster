'use client';

import { useState } from 'react';
import { SongInput } from '@/lib/types';

interface Props { onSuccess: () => void; }

const EMPTY: SongInput = {
  title: '', artist: '', year: new Date().getFullYear(), youtubeUrl: '', cardNumber: undefined,
};

export default function SongForm({ onSuccess }: Props) {
  const [form, setForm] = useState<SongInput>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (field: keyof SongInput) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(prev => ({
        ...prev,
        [field]: field === 'year' || field === 'cardNumber'
          ? Number(e.target.value) || undefined
          : e.target.value,
      }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to add song');
      }
      setForm(EMPTY);
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Song Title <span className="text-amber">*</span></label>
          <input type="text" value={form.title} onChange={set('title')} required
            placeholder="e.g. Bohemian Rhapsody" className="input-dark" />
        </div>
        <div>
          <label className="label">Artist <span className="text-amber">*</span></label>
          <input type="text" value={form.artist} onChange={set('artist')} required
            placeholder="e.g. Queen" className="input-dark" />
        </div>
        <div>
          <label className="label">Release Year <span className="text-amber">*</span></label>
          <input type="number" value={form.year} onChange={set('year')} required
            min={1900} max={new Date().getFullYear()} placeholder="e.g. 1975" className="input-dark" />
        </div>
        <div>
          <label className="label">Card Number <span className="text-muted font-normal normal-case">(optional)</span></label>
          <input type="number" value={form.cardNumber ?? ''} onChange={set('cardNumber')}
            min={1} placeholder="e.g. 1" className="input-dark" />
        </div>
      </div>

      <div>
        <label className="label">YouTube / YouTube Music URL <span className="text-amber">*</span></label>
        <input type="url" value={form.youtubeUrl} onChange={set('youtubeUrl')} required
          placeholder="https://music.youtube.com/watch?v=..." className="input-dark font-mono text-xs" />
        <p className="text-muted text-xs mt-1.5">Paste any YouTube or YouTube Music link — video ID is extracted automatically.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl px-4 py-3 text-sm text-red-400">
          ⚠️ {error}
        </div>
      )}

      <button type="submit" disabled={loading}
        className="btn-amber w-full py-3.5 text-[15px] disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? 'Adding…' : '+ Add Song'}
      </button>
    </form>
  );
}
