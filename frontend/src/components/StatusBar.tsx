import type { ConnectionStatus } from '../hooks/useSSE';
import type { SessionData } from '../types';

interface Props {
  status: ConnectionStatus;
  session: SessionData | null;
  bufferMinutes: number;
}

const statusConfig: Record<ConnectionStatus, { label: string; color: string; dot: string }> = {
  connecting: { label: 'CONNECTING', color: 'text-yellow-400', dot: 'bg-yellow-400 animate-pulse' },
  connected:  { label: 'LIVE (BUFFERED)', color: 'text-f1-teal', dot: 'bg-f1-teal animate-pulse' },
  mock:       { label: 'MOCK MODE', color: 'text-orange-400', dot: 'bg-orange-400' },
  error:      { label: 'CONNECTION ERROR', color: 'text-f1-red', dot: 'bg-f1-red' },
  closed:     { label: 'DISCONNECTED', color: 'text-gray-500', dot: 'bg-gray-500' },
};

export function StatusBar({ status, session, bufferMinutes }: Props) {
  const cfg = statusConfig[status];
  return (
    <div className="flex items-center justify-between px-4 py-2 bg-f1-panel border-b border-f1-border text-xs font-mono">
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
        <span className={`font-semibold tracking-widest ${cfg.color}`}>{cfg.label}</span>
        {status !== 'mock' && (
          <span className="text-gray-500">· {bufferMinutes}min buffer</span>
        )}
      </div>
      {session && (
        <div className="flex items-center gap-4 text-gray-400">
          <span className="text-white font-semibold">{session.circuitName}</span>
          <span>{session.sessionName}</span>
          {session.totalLaps > 0 && (
            <span>LAP <span className="text-white">{session.lap}</span> / {session.totalLaps}</span>
          )}
          {session.safetyCarDeployed && (
            <span className="text-yellow-300 font-bold animate-pulse">⚠ SAFETY CAR</span>
          )}
          {session.redFlagDeployed && (
            <span className="text-f1-red font-bold animate-pulse">🚩 RED FLAG</span>
          )}
        </div>
      )}
    </div>
  );
}
