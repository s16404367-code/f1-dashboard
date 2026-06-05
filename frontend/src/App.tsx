import { useState } from 'react';
import { useSSE } from './hooks/useSSE';
import { useReplay } from './hooks/useReplay';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { StatusBar } from './components/StatusBar';
import { DriverTable } from './components/DriverTable';
import { WeatherPanel } from './components/WeatherPanel';
import { PitStopFeed } from './components/PitStopFeed';
import { TrackMap } from './components/TrackMap';
import { MiniTV } from './components/MiniTV';
import { ReplayEngine } from './components/ReplayEngine';
import { SettingsPanel } from './components/SettingsPanel';
import { LoadingScreen } from './components/LoadingScreen';
import type { Settings } from './types';

const DEFAULT_SETTINGS: Settings = {
  bufferMinutes: 5,
  mockMode: true, // safe default — works without any API keys
  sseUrl: import.meta.env.VITE_SSE_URL || '',
  weatherApiKey: import.meta.env.VITE_WEATHER_KEY || '',
  theme: 'dark',
};

type Tab = 'live' | 'replay' | 'map';

export default function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [tab, setTab] = useState<Tab>('live');

  const { packet, status, buffer } = useSSE(settings);
  const replay = useReplay(buffer);

  useKeyboardShortcuts({
    ' ':           replay.togglePlay,
    'Space':       replay.togglePlay,
    'ArrowLeft':   () => replay.scrubDelta(-1),
    'ArrowRight':  () => replay.scrubDelta(1),
    'ArrowLeft-10': () => replay.scrubDelta(-10),
  });

  const displayPacket = tab === 'replay' && replay.currentPacket ? replay.currentPacket : packet;

  const isLoading = status === 'connecting' && !packet;

  if (isLoading) return <LoadingScreen />;

  const drivers = displayPacket?.drivers ?? [];
  const session = displayPacket?.session ?? null;
  const weather = displayPacket?.weather ?? null;
  const pitStops = displayPacket?.pitStops ?? [];

  return (
    <div className="min-h-screen bg-f1-carbon flex flex-col">
      {/* Top nav */}
      <header className="bg-f1-dark border-b border-f1-border px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="font-display font-black text-f1-red text-lg tracking-widest select-none">F1</div>
          <div className="font-display font-bold text-white text-xs tracking-[0.3em] hidden sm:block">LIVE DASHBOARD</div>
        </div>

        {/* Tabs */}
        <nav className="flex gap-1" role="tablist">
          {(['live', 'replay', 'map'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              role="tab"
              aria-selected={tab === t}
              className={`px-3 py-1.5 text-xs font-display font-bold tracking-widest rounded transition-colors ${
                tab === t ? 'bg-f1-red text-white' : 'text-gray-500 hover:text-white hover:bg-f1-border'
              }`}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </nav>

        <button
          onClick={() => setShowSettings(true)}
          className="text-gray-500 hover:text-white transition-colors text-lg"
          aria-label="Open settings"
          title="Settings"
        >
          ⚙
        </button>
      </header>

      {/* Status bar */}
      <StatusBar status={status} session={session} bufferMinutes={settings.bufferMinutes} />

      {/* Main content */}
      <main className="flex-1 p-3 md:p-4 overflow-auto">
        {tab === 'live' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            {/* Left: Timing tower */}
            <div className="xl:col-span-2 space-y-4">
              <DriverTable drivers={drivers} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <WeatherPanel weather={weather} />
                <PitStopFeed pitStops={pitStops} />
              </div>
            </div>

            {/* Right: Map + TV */}
            <div className="space-y-4">
              <TrackMap drivers={drivers} />
              <MiniTV />
            </div>
          </div>
        )}

        {tab === 'replay' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="xl:col-span-2 space-y-4">
              <ReplayEngine
                replay={replay.state}
                onTogglePlay={replay.togglePlay}
                onScrub={replay.scrub}
                onScrubDelta={replay.scrubDelta}
                onSetSpeed={replay.setSpeed}
                onAddBookmark={replay.addBookmark}
                onRemoveBookmark={replay.removeBookmark}
                onExport={replay.exportReplay}
              />
              <DriverTable drivers={drivers} />
            </div>
            <div className="space-y-4">
              <TrackMap drivers={drivers} />
              <WeatherPanel weather={weather} />
              <PitStopFeed pitStops={pitStops} />
            </div>
          </div>
        )}

        {tab === 'map' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-4">
              <TrackMap drivers={drivers} />
              <MiniTV />
            </div>
            <div className="space-y-4">
              <DriverTable drivers={drivers} />
              <WeatherPanel weather={weather} />
            </div>
          </div>
        )}
      </main>

      {/* Settings modal */}
      {showSettings && (
        <SettingsPanel
          settings={settings}
          onChange={setSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-f1-border px-4 py-2 flex items-center justify-between text-xs font-mono text-gray-700">
        <span>F1 Dashboard · Mock data only · Not affiliated with Formula 1</span>
        <span className="hidden sm:block">Keyboard: Space play/pause · ←/→ scrub</span>
      </footer>
    </div>
  );
}
