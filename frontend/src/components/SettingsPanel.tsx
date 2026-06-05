import type { Settings } from '../types';

interface Props {
  settings: Settings;
  onChange: (s: Settings) => void;
  onClose: () => void;
}

export function SettingsPanel({ settings, onChange, onClose }: Props) {
  const update = (partial: Partial<Settings>) => onChange({ ...settings, ...partial });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-f1-dark border border-f1-border rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-f1-border">
          <span className="font-display text-sm font-bold text-white tracking-widest">SETTINGS</span>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors text-lg" aria-label="Close settings">✕</button>
        </div>

        <div className="p-6 space-y-6 font-mono text-sm">
          {/* Mock Mode */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white font-semibold">Mock Mode</div>
              <div className="text-gray-500 text-xs">Use simulated data (no Worker needed)</div>
            </div>
            <button
              onClick={() => update({ mockMode: !settings.mockMode })}
              className={`relative w-12 h-6 rounded-full transition-colors ${settings.mockMode ? 'bg-f1-red' : 'bg-f1-border'}`}
              role="switch"
              aria-checked={settings.mockMode}
            >
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform shadow ${settings.mockMode ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          {/* SSE URL */}
          <div className="space-y-1">
            <label className="text-gray-400 text-xs">Worker SSE URL</label>
            <input
              type="url"
              value={settings.sseUrl}
              onChange={e => update({ sseUrl: e.target.value })}
              placeholder="https://your-worker.workers.dev/sse"
              className="w-full bg-f1-carbon border border-f1-border rounded px-3 py-2 text-white placeholder-gray-700 focus:outline-none focus:border-f1-red text-xs"
              disabled={settings.mockMode}
            />
            <div className="text-gray-700 text-xs">Set VITE_SSE_URL in Cloudflare Pages env to pre-fill</div>
          </div>

          {/* Buffer */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-gray-400 text-xs">Live Buffer Delay</label>
              <span className="text-f1-teal font-bold">{settings.bufferMinutes} min</span>
            </div>
            <input
              type="range" min={0} max={15} step={1}
              value={settings.bufferMinutes}
              onChange={e => update({ bufferMinutes: Number(e.target.value) })}
              className="w-full accent-f1-red"
              aria-label="Buffer minutes"
            />
            <div className="text-gray-700 text-xs">0 = instant, 5 = 5-minute delay (recommended for "live" use)</div>
          </div>

          {/* Weather API */}
          <div className="space-y-1">
            <label className="text-gray-400 text-xs">OpenWeatherMap API Key (optional)</label>
            <input
              type="password"
              value={settings.weatherApiKey}
              onChange={e => update({ weatherApiKey: e.target.value })}
              placeholder="Leave blank to use mock weather"
              className="w-full bg-f1-carbon border border-f1-border rounded px-3 py-2 text-white placeholder-gray-700 focus:outline-none focus:border-f1-red text-xs"
            />
          </div>

          {/* Stream URL */}
          <div className="space-y-1">
            <label className="text-gray-400 text-xs">Legal Stream Embed URL (optional)</label>
            <input
              type="url"
              placeholder="https://… (legal stream embed)"
              className="w-full bg-f1-carbon border border-f1-border rounded px-3 py-2 text-white placeholder-gray-700 focus:outline-none focus:border-f1-red text-xs"
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-f1-border">
          <button
            onClick={onClose}
            className="w-full py-2 bg-f1-red hover:bg-red-600 rounded text-white font-display font-bold text-sm tracking-widest transition-colors"
          >
            SAVE &amp; CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
