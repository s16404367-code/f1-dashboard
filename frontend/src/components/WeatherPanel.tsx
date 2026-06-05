import type { WeatherData } from '../types';

interface Props {
  weather: WeatherData | null;
}

export function WeatherPanel({ weather }: Props) {
  if (!weather) return (
    <div className="bg-f1-panel rounded-lg border border-f1-border p-4 animate-pulse">
      <div className="h-4 bg-f1-border rounded w-1/2 mb-3" />
      <div className="h-8 bg-f1-border rounded w-3/4" />
    </div>
  );

  return (
    <div className="bg-f1-panel rounded-lg border border-f1-border overflow-hidden animate-fade-in">
      <div className="px-4 py-2 border-b border-f1-border">
        <span className="text-f1-teal font-display text-xs font-bold tracking-widest">CLIMATE</span>
      </div>
      <div className="p-4 grid grid-cols-2 gap-3 text-sm font-mono">
        <Stat label="AIR TEMP" value={`${weather.airTemp.toFixed(1)}°C`} color="text-orange-300" />
        <Stat label="TRACK TEMP" value={`${weather.trackTemp.toFixed(1)}°C`} color="text-f1-red" />
        <Stat label="HUMIDITY" value={`${weather.humidity.toFixed(0)}%`} color="text-blue-300" />
        <Stat label="WIND" value={`${weather.windSpeed.toFixed(0)} km/h ${weather.windDirection}`} color="text-gray-300" />
        <Stat label="CONDITIONS" value={weather.condition} color="text-yellow-300" />
        <Stat label="RAIN RISK" value={`${weather.rainRisk}%`} color={weather.rainRisk > 50 ? 'text-blue-400' : 'text-gray-400'} />
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div>
      <div className="text-gray-600 text-xs mb-0.5">{label}</div>
      <div className={`font-semibold ${color}`}>{value}</div>
    </div>
  );
}
