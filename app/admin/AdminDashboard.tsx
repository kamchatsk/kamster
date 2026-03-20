'use client';

import { useEffect, useState, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import SongForm from '@/components/SongForm';
import SongTable from '@/components/SongTable';
import { Song } from '@/lib/types';

export default function AdminDashboard() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchSongs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/songs');
      if (res.ok) setSongs(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSongs(); }, [fetchSongs]);

  const handleDelete = (id: string) => setSongs(prev => prev.filter(s => s.id !== id));

  const handlePrint = async (ids: string[]) => {
    setPrinting(true);
    try {
      const res = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songIds: ids }),
      });
      if (!res.ok) throw new Error('Failed to generate cards');
      const html = await res.text();
      const blob = new Blob([html], { type: 'text/html' });
      window.open(URL.createObjectURL(blob), '_blank');
    } catch {
      alert('Error generating print cards. Please try again.');
    } finally {
      setPrinting(false);
    }
  };

  const stats = [
    { label: 'Total Songs',   value: songs.length },
    { label: 'Earliest',      value: songs.length ? Math.min(...songs.map(s => s.year)) : '—' },
    { label: 'Latest',        value: songs.length ? Math.max(...songs.map(s => s.year)) : '—' },
    { label: 'With Card #',   value: songs.filter(s => s.cardNumber).length },
  ];

  return (
    <div className="min-h-dvh bg-bg">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-3xl font-bold text-text tracking-tight">
              Admin <span className="text-amber italic">Dashboard</span>
            </h1>
            <p className="text-muted text-sm mt-1">Manage songs and print QR game cards</p>
          </div>
          <button
            onClick={() => setShowForm(v => !v)}
            className={showForm ? 'btn-ghost px-5 py-2.5 text-sm' : 'btn-amber px-5 py-2.5 text-sm'}
          >
            {showForm ? '✕ Cancel' : '+ Add Song'}
          </button>
        </div>

        {/* Add song form */}
        {showForm && (
          <div className="bg-card rounded-3xl border border-border p-6">
            <h2 className="font-display font-semibold text-lg text-text mb-5">Add a Song</h2>
            <SongForm onSuccess={() => { setShowForm(false); fetchSongs(); }} />
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map(({ label, value }) => (
            <div key={label} className="bg-card rounded-2xl border border-border p-4">
              <p className="label mb-1">{label}</p>
              <p className="font-display text-3xl font-bold text-text">{value}</p>
            </div>
          ))}
        </div>

        {/* Song library */}
        <div className="bg-card rounded-3xl border border-border p-6">
          <h2 className="font-display font-semibold text-lg text-text mb-5">Song Library</h2>
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-3 text-muted">
              <div className="w-5 h-5 rounded-full border-2 border-muted border-t-amber animate-spin" />
              <span className="text-sm">Loading songs…</span>
            </div>
          ) : (
            <SongTable songs={songs} onDelete={handleDelete} onPrint={handlePrint} printing={printing} />
          )}
        </div>

        {/* Print tips */}
        <div className="bg-amber/8 border border-amber/20 rounded-2xl p-5">
          <p className="font-semibold text-amber text-sm mb-2">📋 Printing Tips</p>
          <ul className="text-sm text-text/60 space-y-1 list-disc list-inside">
            <li>Select songs in the table then click <span className="text-amber">Print cards</span>, or use <span className="text-amber">Print All</span>.</li>
            <li>In the printer dialog, choose <strong className="text-text/80">double-sided</strong>, flip on the <strong className="text-text/80">short edge</strong>.</li>
            <li>Cards are credit-card sized — 8 per A4 sheet (4 fronts + 4 aligned backs).</li>
            <li>Cut along card borders — each QR front matches its answer back.</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
