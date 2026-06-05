import { useState } from 'react';
import type { ReplayState } from '../types';

interface Props {
  replay: ReplayState;
  onTogglePlay: () => void;
  onScrub: (index: number) => void;
  onScrubDelta: (delta: number) => void;
  onSetSpeed: (speed: 0.5 | 1 | 2) => void;
  onAddBookmark: (label: string) => void;
  onRemoveBookmark: (id: string) => void;
  onExport: () => void;
}

export function ReplayEngine({
  replay, onTogglePlay, onScrub, onScrubDelta, onSetSpeed,
  onAddBookmark, onRemoveBookmark, onExport,
}: Props) {
  const [bookmarkLabel, setBookmarkLabel] = useState('');
  const { packets, currentIndex, playing, speed, bookmarks } = replay;
  const total = packets.length;
  const pct = total > 1 ? (currentIndex / (total - 1)) * 100 : 0;
  const currentPkt = packets[currentIndex];

  const speeds: Array<0.5 | 1 | 2> = [0.5, 1, 2];

  return (
    <div className="bg-f1-panel rounded-lg border border-f1-border overflow-hidden">
      <div className="px-4 py-2 border-b border-f1-border flex items-center justify-between">
        <span className="text-green-400 font-display text-xs font-bold tracking-widest">REPLAY ENGINE</span>
        <span className="text-gray-600 text-xs font-mono">{total} packets buffered</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Scrubber */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-gray-500">
            <span>Frame {currentIndex + 1} / {total || 1}</span>
            {currentPkt && (
              <span>{new Date(currentPkt.receivedAt).toLocaleTimeString()}</span>
            )}
          </div>
          <div className="relative group">
            <input
              type="range"
              min={0}
              max={Math.max(0, total - 1)}
              value={currentIndex}
              onChange={e => onScrub(Number(e.target.value))}
              className="w-full h-2 rounded cursor-pointer accent-f1-red"
              aria-label="Replay timeline"
            />
            {/* Bookmark markers */}
            {bookmarks.map(b => (
              <div
                key={b.id}
                className="absolute top-0 w-0.5 h-2 bg-yellow-400 pointer-events-none"
                style={{ left: `${total > 1 ? (b.packetIndex / (total - 1)) * 100 : 0}%` }}
                title={b.label}
              />
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Previous 10s */}
          <button
            onClick={() => onScrubDelta(-10)}
            className="w-8 h-8 rounded border border-f1-border text-gray-400 hover:text-white hover:border-f1-red transition-colors flex items-center justify-center text-sm"
            title="← Back 10 frames"
            aria-label="Back 10 frames"
          >
            ◀◀
          </button>

          {/* Play/Pause */}
          <button
            onClick={onTogglePlay}
            className="w-10 h-10 rounded-full bg-f1-red hover:bg-red-600 transition-colors flex items-center justify-center text-white font-bold shadow-lg"
            title="Space to toggle"
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? '⏸' : '▶'}
          </button>

          {/* Forward 10s */}
          <button
            onClick={() => onScrubDelta(10)}
            className="w-8 h-8 rounded border border-f1-border text-gray-400 hover:text-white hover:border-f1-red transition-colors flex items-center justify-center text-sm"
            title="→ Forward 10 frames"
            aria-label="Forward 10 frames"
          >
            ▶▶
          </button>

          {/* Speed */}
          <div className="flex gap-1 ml-2">
            {speeds.map(s => (
              <button
                key={s}
                onClick={() => onSetSpeed(s)}
                className={`px-2 py-1 text-xs font-mono rounded border transition-colors ${
                  speed === s
                    ? 'border-f1-red bg-f1-red/20 text-f1-red'
                    : 'border-f1-border text-gray-500 hover:text-white hover:border-gray-400'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Export */}
          <button
            onClick={onExport}
            className="ml-auto px-3 py-1 text-xs font-mono border border-f1-border rounded text-gray-400 hover:text-white hover:border-gray-400 transition-colors"
            title="Export replay JSON"
          >
            ↓ Export
          </button>
        </div>

        {/* Keyboard hint */}
        <div className="text-xs font-mono text-gray-700 flex gap-4">
          <span>[Space] play/pause</span>
          <span>[←/→] scrub</span>
        </div>

        {/* Bookmarks */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              value={bookmarkLabel}
              onChange={e => setBookmarkLabel(e.target.value)}
              placeholder="Bookmark label…"
              className="flex-1 bg-f1-carbon border border-f1-border rounded px-2 py-1 text-xs font-mono text-white placeholder-gray-700 focus:outline-none focus:border-f1-red"
            />
            <button
              onClick={() => { onAddBookmark(bookmarkLabel || `Frame ${currentIndex}`); setBookmarkLabel(''); }}
              className="px-3 py-1 bg-f1-border rounded text-xs font-mono text-gray-300 hover:bg-f1-red/30 hover:text-white transition-colors"
            >
              + Bookmark
            </button>
          </div>
          {bookmarks.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {bookmarks.map(b => (
                <div
                  key={b.id}
                  className="flex items-center gap-1 px-2 py-0.5 bg-yellow-400/10 border border-yellow-400/30 rounded text-xs font-mono text-yellow-300"
                >
                  <button onClick={() => onScrub(b.packetIndex)} className="hover:text-yellow-100">
                    🔖 {b.label}
                  </button>
                  <button onClick={() => onRemoveBookmark(b.id)} className="text-gray-600 hover:text-red-400 ml-1">✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
