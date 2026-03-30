import type { PeptideProtocol } from './types'

export const DEFAULT_PROTOCOLS: Omit<PeptideProtocol, 'id'>[] = [
  {
    name: 'GHK-Cu',
    dosage: '10 units (100mcg vial, 3mL bac water)',
    frequency: 'Daily',
    timing: 'morning',
    notes: 'With food. No other peptides within 30 min.',
    active: true,
  },
  {
    name: 'Tesamorelin',
    dosage: '1mg/day',
    frequency: '5 days on / 2 days off',
    timing: 'bedtime',
    notes: 'Fasted. Cycle: 5 on, 2 off.',
    active: true,
    cycleOn: 5,
    cycleOff: 2,
    cycleStartDate: '2026-03-01',
  },
  {
    name: 'Retatrutide',
    dosage: '1.5mg (3mg/week split)',
    frequency: 'Mon/Thu',
    timing: 'morning',
    notes: '3mg/week split Mon/Thu.',
    active: true,
  },
  {
    name: 'MT2',
    dosage: '30 units loading / 5 units maintenance',
    frequency: '3x/week loading, 1x/week maintenance',
    timing: 'morning',
    notes: '10mg vial, 2mL water. Loading: 30 units 3x/week. Maintenance: 5 units.',
    active: true,
  },
  {
    name: 'MOTS-c',
    dosage: '1-2mg/day (ramping)',
    frequency: 'Daily',
    timing: 'pre-ride',
    notes: '40mg vial, 4mL bac water (10mg/mL). Start 1mg, ramp to 2mg. Before afternoon ride.',
    active: true,
  },
]

export function isDueToday(protocol: PeptideProtocol): boolean {
  const today = new Date()
  const dayOfWeek = today.getDay() // 0=Sun, 1=Mon, ...

  // Tesamorelin: 5 on / 2 off cycle
  if (protocol.cycleOn && protocol.cycleOff && protocol.cycleStartDate) {
    const start = new Date(protocol.cycleStartDate)
    const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    const cycleLength = protocol.cycleOn + protocol.cycleOff
    const dayInCycle = ((diffDays % cycleLength) + cycleLength) % cycleLength
    return dayInCycle < protocol.cycleOn
  }

  // Retatrutide: Mon/Thu
  if (protocol.name === 'Retatrutide') {
    return dayOfWeek === 1 || dayOfWeek === 4
  }

  // MT2: 3x/week (Mon/Wed/Fri loading)
  if (protocol.name === 'MT2') {
    return dayOfWeek === 1 || dayOfWeek === 3 || dayOfWeek === 5
  }

  // Default: daily
  return true
}

export function getTimingLabel(timing: PeptideProtocol['timing']): string {
  switch (timing) {
    case 'morning': return 'Morning'
    case 'pre-ride': return 'Pre-Ride'
    case 'bedtime': return 'Bedtime'
  }
}
