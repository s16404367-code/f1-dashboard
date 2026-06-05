import { useEffect, useRef, useCallback, useState } from 'react';
import type { LivePacket, Settings } from '../types';
import { generateMockPacket } from '../lib/mockData';

export type ConnectionStatus = 'connecting' | 'connected' | 'mock' | 'error' | 'closed';

interface UseSSEReturn {
  packet: LivePacket | null;
  status: ConnectionStatus;
  buffer: LivePacket[];
}

const BUFFER_MAX = 600; // up to 10 min of 1s packets

export function useSSE(settings: Settings): UseSSEReturn {
  const [packet, setPacket] = useState<LivePacket | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const bufferRef = useRef<LivePacket[]>([]);
  const [buffer, setBuffer] = useState<LivePacket[]>([]);
  const esRef = useRef<EventSource | null>(null);
  const mockTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pushToBuffer = useCallback((pkt: LivePacket) => {
    bufferRef.current = [...bufferRef.current, pkt].slice(-BUFFER_MAX);
    setBuffer([...bufferRef.current]);

    // Apply buffer delay: show packet only if it's old enough
    const delayMs = settings.bufferMinutes * 60 * 1000;
    const now = Date.now();
    // Find the most recent packet that is older than bufferMinutes
    const eligible = bufferRef.current.filter(p => now - p.receivedAt >= delayMs);
    if (eligible.length > 0) {
      setPacket(eligible[eligible.length - 1]);
    }
  }, [settings.bufferMinutes]);

  // Mock mode
  useEffect(() => {
    if (!settings.mockMode) return;
    setStatus('mock');
    let prev: LivePacket | undefined;
    mockTimerRef.current = setInterval(() => {
      const pkt = generateMockPacket(prev);
      prev = pkt;
      // In mock mode skip the real buffer delay so the dashboard shows immediately
      bufferRef.current = [...bufferRef.current, pkt].slice(-BUFFER_MAX);
      setBuffer([...bufferRef.current]);
      setPacket(pkt);
    }, 1000);
    return () => {
      if (mockTimerRef.current) clearInterval(mockTimerRef.current);
    };
  }, [settings.mockMode]);

  // Real SSE mode
  useEffect(() => {
    if (settings.mockMode || !settings.sseUrl) return;
    setStatus('connecting');

    try {
      const es = new EventSource(settings.sseUrl);
      esRef.current = es;

      es.onopen = () => setStatus('connected');

      es.onmessage = (ev) => {
        try {
          const pkt: LivePacket = JSON.parse(ev.data);
          pushToBuffer(pkt);
        } catch { /* ignore malformed */ }
      };

      es.addEventListener('f1packet', (ev) => {
        try {
          const pkt: LivePacket = JSON.parse((ev as MessageEvent).data);
          pushToBuffer(pkt);
        } catch { /* ignore */ }
      });

      es.onerror = () => setStatus('error');

      return () => {
        es.close();
        setStatus('closed');
      };
    } catch {
      setStatus('error');
    }
  }, [settings.mockMode, settings.sseUrl, pushToBuffer]);

  return { packet, status, buffer };
}
