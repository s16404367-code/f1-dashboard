export interface Driver {
  driverNumber: number;
  driverCode: string;
  fullName: string;
  teamName: string;
  teamColor: string;
  position: number;
  gap: string;        // gap to leader e.g. "+1.234" or "LEADER"
  interval: string;   // gap to car ahead
  lastLapTime: string;
  bestLapTime: string;
  tyre: TyreCompound;
  tyreAge: number;    // laps on current tyre
  lapProgress: number; // 0.0 – 1.0 around the track
  sector: 1 | 2 | 3;
  pitStops: number;
  speed: number;      // km/h approx
  drs: boolean;
  retired: boolean;
}

export type TyreCompound = 'SOFT' | 'MEDIUM' | 'HARD' | 'INTER' | 'WET';

export interface SessionData {
  sessionName: string;   // e.g. "RACE" | "QUALIFYING" | "FP1"
  circuitName: string;
  circuitShortName: string;
  round: number;
  season: number;
  status: 'LIVE' | 'PAUSED' | 'FINISHED' | 'UPCOMING';
  lap: number;
  totalLaps: number;
  safetyCarDeployed: boolean;
  virtualSafetyCarDeployed: boolean;
  redFlagDeployed: boolean;
  timestamp: number; // Unix ms from worker (buffered)
}

export interface WeatherData {
  airTemp: number;
  trackTemp: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  condition: string; // "Clear" | "Cloudy" | "Rain" etc
  rainRisk: number; // 0–100
}

export interface PitStop {
  driverCode: string;
  lap: number;
  duration: string; // "2.4s"
  tyreIn: TyreCompound;
  tyreOut: TyreCompound;
  timestamp: number;
}

export interface LivePacket {
  session: SessionData;
  drivers: Driver[];
  weather: WeatherData;
  pitStops: PitStop[];
  receivedAt: number; // client Unix ms
}

export interface ReplayBookmark {
  id: string;
  label: string;
  packetIndex: number;
  timestamp: number;
}

export interface ReplayState {
  packets: LivePacket[];
  currentIndex: number;
  playing: boolean;
  speed: 0.5 | 1 | 2;
  bookmarks: ReplayBookmark[];
}

export interface Settings {
  bufferMinutes: number;
  mockMode: boolean;
  sseUrl: string;
  weatherApiKey: string;
  theme: 'dark';
}
