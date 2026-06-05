import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { generateMockPacket } from '../lib/mockData'
import { DriverTable } from '../components/DriverTable'
import { WeatherPanel } from '../components/WeatherPanel'
import { ReplayEngine } from '../components/ReplayEngine'
import type { ReplayState } from '../types'

// ── mockData ───────────────────────────────────────────────────────────────
describe('generateMockPacket', () => {
  it('generates a packet with 20 drivers', () => {
    const pkt = generateMockPacket()
    expect(pkt.drivers).toHaveLength(20)
  })

  it('has a LIVE session', () => {
    const pkt = generateMockPacket()
    expect(pkt.session.status).toBe('LIVE')
  })

  it('increments lap progress on successive calls', () => {
    const p1 = generateMockPacket()
    const p2 = generateMockPacket(p1)
    // At least one driver should have moved
    const moved = p2.drivers.some((d, i) => d.lapProgress !== p1.drivers[i].lapProgress)
    expect(moved).toBe(true)
  })

  it('all drivers have valid tyre compounds', () => {
    const pkt = generateMockPacket()
    const valid = ['SOFT', 'MEDIUM', 'HARD', 'INTER', 'WET']
    pkt.drivers.forEach(d => expect(valid).toContain(d.tyre))
  })

  it('has weather data', () => {
    const pkt = generateMockPacket()
    expect(pkt.weather).toBeDefined()
    expect(pkt.weather.airTemp).toBeGreaterThan(0)
  })
})

// ── DriverTable ────────────────────────────────────────────────────────────
describe('DriverTable', () => {
  it('renders all drivers', () => {
    const pkt = generateMockPacket()
    render(<DriverTable drivers={pkt.drivers} />)
    pkt.drivers.forEach(d => {
      expect(screen.getByText(d.driverCode)).toBeInTheDocument()
    })
  })

  it('shows LEADER for position 1 driver', () => {
    const pkt = generateMockPacket()
    render(<DriverTable drivers={pkt.drivers} />)
    expect(screen.getByText('LEADER')).toBeInTheDocument()
  })

  it('renders TIMING TOWER heading', () => {
    const pkt = generateMockPacket()
    render(<DriverTable drivers={pkt.drivers} />)
    expect(screen.getByText('TIMING TOWER')).toBeInTheDocument()
  })
})

// ── WeatherPanel ───────────────────────────────────────────────────────────
describe('WeatherPanel', () => {
  it('shows loading skeleton when weather is null', () => {
    const { container } = render(<WeatherPanel weather={null} />)
    expect(container.querySelector('.animate-pulse')).toBeTruthy()
  })

  it('shows climate data when provided', () => {
    const pkt = generateMockPacket()
    render(<WeatherPanel weather={pkt.weather} />)
    expect(screen.getByText('CLIMATE')).toBeInTheDocument()
    expect(screen.getByText(/°C/)).toBeInTheDocument()
  })
})

// ── ReplayEngine ───────────────────────────────────────────────────────────
describe('ReplayEngine', () => {
  const makeProps = (overrides: Partial<ReplayState> = {}) => {
    const packets = Array.from({ length: 50 }, (_, i) => generateMockPacket())
    const state: ReplayState = {
      packets,
      currentIndex: 0,
      playing: false,
      speed: 1,
      bookmarks: [],
      ...overrides,
    }
    return {
      replay: state,
      onTogglePlay: vi.fn(),
      onScrub: vi.fn(),
      onScrubDelta: vi.fn(),
      onSetSpeed: vi.fn(),
      onAddBookmark: vi.fn(),
      onRemoveBookmark: vi.fn(),
      onExport: vi.fn(),
    }
  }

  it('renders play button when paused', () => {
    const props = makeProps()
    render(<ReplayEngine {...props} />)
    expect(screen.getByLabelText('Play')).toBeInTheDocument()
  })

  it('renders pause button when playing', () => {
    const props = makeProps({ playing: true })
    render(<ReplayEngine {...props} />)
    expect(screen.getByLabelText('Pause')).toBeInTheDocument()
  })

  it('calls onTogglePlay when play button clicked', () => {
    const props = makeProps()
    render(<ReplayEngine {...props} />)
    fireEvent.click(screen.getByLabelText('Play'))
    expect(props.onTogglePlay).toHaveBeenCalled()
  })

  it('shows correct packet count', () => {
    const props = makeProps()
    render(<ReplayEngine {...props} />)
    expect(screen.getByText('50 packets buffered')).toBeInTheDocument()
  })

  it('calls onExport when export clicked', () => {
    const props = makeProps()
    render(<ReplayEngine {...props} />)
    fireEvent.click(screen.getByText(/Export/))
    expect(props.onExport).toHaveBeenCalled()
  })

  it('speed buttons are rendered', () => {
    const props = makeProps()
    render(<ReplayEngine {...props} />)
    expect(screen.getByText('0.5x')).toBeInTheDocument()
    expect(screen.getByText('1x')).toBeInTheDocument()
    expect(screen.getByText('2x')).toBeInTheDocument()
  })
})
