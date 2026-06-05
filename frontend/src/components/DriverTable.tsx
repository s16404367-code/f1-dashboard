import type { Driver } from '../types';

interface Props {
  drivers: Driver[];
}

const TYRE_COLORS: Record<string, string> = {
  SOFT:   'bg-red-500',
  MEDIUM: 'bg-yellow-400',
  HARD:   'bg-white',
  INTER:  'bg-green-500',
  WET:    'bg-blue-500',
};

const TYRE_LABELS: Record<string, string> = {
  SOFT: 'S', MEDIUM: 'M', HARD: 'H', INTER: 'I', WET: 'W',
};

export function DriverTable({ drivers }: Props) {
  const sorted = [...drivers].sort((a, b) => a.position - b.position);

  return (
    <div className="bg-f1-panel rounded-lg border border-f1-border overflow-hidden animate-fade-in">
      <div className="px-4 py-2 border-b border-f1-border flex items-center gap-2">
        <span className="text-f1-red font-display text-xs font-bold tracking-widest">TIMING TOWER</span>
      </div>
      <div className="overflow-auto max-h-[520px]">
        <table className="w-full text-sm font-mono">
          <thead>
            <tr className="text-gray-500 text-xs border-b border-f1-border">
              <th className="px-3 py-2 text-left w-8">POS</th>
              <th className="px-3 py-2 text-left">DRIVER</th>
              <th className="px-3 py-2 text-center">TYRE</th>
              <th className="px-3 py-2 text-right">GAP</th>
              <th className="px-3 py-2 text-right">INT</th>
              <th className="px-3 py-2 text-right">LAST LAP</th>
              <th className="px-3 py-2 text-right hidden md:table-cell">BEST</th>
              <th className="px-3 py-2 text-center hidden lg:table-cell">PIT</th>
              <th className="px-3 py-2 text-center hidden lg:table-cell">DRS</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((d, i) => (
              <tr
                key={d.driverNumber}
                className={`border-b border-f1-border/50 transition-colors hover:bg-white/5 ${d.retired ? 'opacity-40' : ''}`}
              >
                <td className="px-3 py-2 text-gray-400 font-bold">{d.position}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-1 h-5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: d.teamColor }}
                    />
                    <div>
                      <span className="font-bold text-white">{d.driverCode}</span>
                      <span className="text-gray-500 text-xs ml-2 hidden sm:inline">{d.teamName}</span>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center justify-center gap-1">
                    <div className={`w-4 h-4 rounded-full flex-shrink-0 ${TYRE_COLORS[d.tyre]}`} title={d.tyre} />
                    <span className="text-xs text-gray-400">{TYRE_LABELS[d.tyre]}</span>
                    <span className="text-xs text-gray-600">+{d.tyreAge}</span>
                  </div>
                </td>
                <td className="px-3 py-2 text-right">
                  {d.gap === 'LEADER'
                    ? <span className="text-f1-gold font-bold text-xs">LEADER</span>
                    : <span className="text-gray-300">{d.gap}</span>
                  }
                </td>
                <td className="px-3 py-2 text-right text-gray-400">{d.interval}</td>
                <td className="px-3 py-2 text-right">
                  {i === 0
                    ? <span className="text-f1-teal">{d.lastLapTime}</span>
                    : <span className="text-gray-300">{d.lastLapTime}</span>
                  }
                </td>
                <td className="px-3 py-2 text-right text-gray-500 hidden md:table-cell">{d.bestLapTime}</td>
                <td className="px-3 py-2 text-center text-gray-400 hidden lg:table-cell">{d.pitStops}</td>
                <td className="px-3 py-2 text-center hidden lg:table-cell">
                  {d.drs && <span className="text-f1-teal text-xs font-bold">DRS</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
