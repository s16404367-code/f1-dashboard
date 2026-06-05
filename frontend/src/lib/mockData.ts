import type { Driver, LivePacket, PitStop, SessionData, TyreCompound, WeatherData } from '../types';

const TEAMS = [
  { name: 'Red Bull Racing', color: '#3671C6', drivers: [{ code: 'VER', name: 'Max Verstappen', num: 1 }, { code: 'PER', name: 'Sergio Perez', num: 11 }] },
  { name: 'Ferrari', color: '#E8002D', drivers: [{ code: 'LEC', name: 'Charles Leclerc', num: 16 }, { code: 'SAI', name: 'Carlos Sainz', num: 55 }] },
  { name: 'Mercedes', color: '#27F4D2', drivers: [{ code: 'HAM', name: 'Lewis Hamilton', num: 44 }, { code: 'RUS', name: 'George Russell', num: 63 }] },
  { name: 'McLaren', color: '#FF8000', drivers: [{ code: 'NOR', name: 'Lando Norris', num: 4 }, { code: 'PIA', name: 'Oscar Piastri', num: 81 }] },
  { name: 'Aston Martin', color: '#358C75', drivers: [{ code: 'ALO', name: 'Fernando Alonso', num: 14 }, { code: 'STR', name: 'Lance Stroll', num: 18 }] },
  { name: 'Alpine', color: '#FF87BC', drivers: [{ code: 'GAS', name: 'Pierre Gasly', num: 10 }, { code: 'OCO', name: 'Esteban Ocon', num: 31 }] },
  { name: 'Williams', color: '#64C4FF', drivers: [{ code: 'ALB', name: 'Alexander Albon', num: 23 }, { code: 'SAR', name: 'Logan Sargeant', num: 2 }] },
  { name: 'RB', color: '#6692FF', drivers: [{ code: 'TSU', name: 'Yuki Tsunoda', num: 22 }, { code: 'RIC', name: 'Daniel Ricciardo', num: 3 }] },
  { name: 'Kick Sauber', color: '#52E252', drivers: [{ code: 'BOT', name: 'Valtteri Bottas', num: 77 }, { code: 'ZHO', name: 'Guanyu Zhou', num: 24 }] },
  { name: 'Haas', color: '#B6BABD', drivers: [{ code: 'HUL', name: 'Nico Hulkenberg', num: 27 }, { code: 'MAG', name: 'Kevin Magnussen', num: 20 }] },
];

const TYRES: TyreCompound[] = ['SOFT', 'MEDIUM', 'HARD', 'INTER', 'WET'];

function fmtLap(ms: number): string {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

let _packetSeed = 0;
let _driverState: Driver[] = [];

function initDriverState(): Driver[] {
  const drivers: Driver[] = [];
  let pos = 1;
  for (const team of TEAMS) {
    for (const d of team.drivers) {
      const tyre = TYRES[Math.floor(Math.random() * 3)] as TyreCompound;
      drivers.push({
        driverNumber: d.num,
        driverCode: d.code,
        fullName: d.name,
        teamName: team.name,
        teamColor: team.color,
        position: pos,
        gap: pos === 1 ? 'LEADER' : `+${(pos * 1.23 + Math.random()).toFixed(3)}`,
        interval: pos === 1 ? '—' : `+${(1.23 + Math.random() * 0.5).toFixed(3)}`,
        lastLapTime: fmtLap(90000 + Math.random() * 3000),
        bestLapTime: fmtLap(88000 + Math.random() * 2000),
        tyre,
        tyreAge: Math.floor(Math.random() * 20),
        lapProgress: Math.random(),
        sector: (Math.floor(Math.random() * 3) + 1) as 1 | 2 | 3,
        pitStops: Math.floor(Math.random() * 2),
        speed: 280 + Math.floor(Math.random() * 80),
        drs: Math.random() > 0.7,
        retired: false,
      });
      pos++;
    }
  }
  return drivers;
}

function tickDrivers(prev: Driver[], lap: number): Driver[] {
  return prev.map(d => {
    const newProgress = (d.lapProgress + 0.003 + Math.random() * 0.002) % 1;
    const newSector = newProgress < 0.33 ? 1 : newProgress < 0.66 ? 2 : 3;
    const lapMs = 89000 + Math.random() * 3000;
    const gapBase = d.position === 1 ? 0 : d.position * 1.2 + (Math.random() - 0.5) * 0.3;
    return {
      ...d,
      lapProgress: newProgress,
      sector: newSector as 1 | 2 | 3,
      lastLapTime: fmtLap(lapMs),
      speed: 200 + Math.floor(Math.random() * 160),
      drs: Math.random() > 0.65,
      gap: d.position === 1 ? 'LEADER' : `+${gapBase.toFixed(3)}`,
      interval: d.position === 1 ? '—' : `+${(1.1 + Math.random() * 0.8).toFixed(3)}`,
      tyreAge: d.tyreAge + (Math.random() > 0.98 ? 0 : 1), // rare reset on pit
      pitStops: Math.random() > 0.99 ? d.pitStops + 1 : d.pitStops,
    };
  });
}

export function generateMockPacket(prevPacket?: LivePacket): LivePacket {
  _packetSeed++;
  const lap = prevPacket ? prevPacket.session.lap + (Math.random() > 0.8 ? 1 : 0) : 5;
  const clampedLap = Math.min(lap, 57);

  if (_driverState.length === 0) {
    _driverState = initDriverState();
  } else {
    _driverState = tickDrivers(_driverState, clampedLap);
  }

  const session: SessionData = {
    sessionName: 'RACE',
    circuitName: 'Circuit de Monaco',
    circuitShortName: 'MON',
    round: 8,
    season: 2024,
    status: 'LIVE',
    lap: clampedLap,
    totalLaps: 78,
    safetyCarDeployed: Math.random() > 0.97,
    virtualSafetyCarDeployed: false,
    redFlagDeployed: false,
    timestamp: Date.now(),
  };

  const weather: WeatherData = {
    airTemp: 22 + Math.random() * 4,
    trackTemp: 38 + Math.random() * 6,
    humidity: 55 + Math.random() * 20,
    windSpeed: 8 + Math.random() * 10,
    windDirection: 'NNW',
    condition: 'Clear',
    rainRisk: 12,
  };

  const pitStops: PitStop[] = _driverState
    .filter(d => d.pitStops > 0 && Math.random() > 0.9)
    .slice(0, 2)
    .map(d => ({
      driverCode: d.driverCode,
      lap: clampedLap,
      duration: `${(2.2 + Math.random() * 1.5).toFixed(1)}s`,
      tyreIn: d.tyre,
      tyreOut: TYRES[Math.floor(Math.random() * 3)] as TyreCompound,
      timestamp: Date.now(),
    }));

  return {
    session,
    drivers: _driverState,
    weather,
    pitStops,
    receivedAt: Date.now(),
  };
}
