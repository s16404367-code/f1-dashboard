import type { PitStop } from '../types';

interface Props {
  pitStops: PitStop[];
}

const TYRE_COLORS: Record<string, string> = {
  SOFT: 'text-red-400', MEDIUM: 'text-yellow-400',
  HARD: 'text-white', INTER: 'text-green-400', WET: 'text-blue-400',
};

export function PitStopFeed({ pitStops }: Props) {
  const recent = [...pitStops].reverse().slice(0, 8);
  return (
    <div className="bg-f1-panel rounded-lg border border-f1-border overflow-hidden">
      <div className="px-4 py-2 border-b border-f1-border">
        <span className="text-f1-gold font-display text-xs font-bold tracking-widest">PIT STOPS</span>
      </div>
      <div className="divide-y divide-f1-border/30 max-h-48 overflow-y-auto">
        {recent.length === 0 && (
          <div className="px-4 py-4 text-gray-600 text-xs font-mono text-center">No pit stops yet</div>
        )}
        {recent.map((p, i) => (
          <div key={i} className="px-4 py-2 flex items-center justify-between text-xs font-mono animate-slide-in">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white w-8">{p.driverCode}</span>
              <span className="text-gray-500">Lap {p.lap}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={TYRE_COLORS[p.tyreIn]}>{p.tyreIn[0]}</span>
              <span className="text-gray-600">→</span>
              <span className={TYRE_COLORS[p.tyreOut]}>{p.tyreOut[0]}</span>
              <span className="text-f1-teal font-bold">{p.duration}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
