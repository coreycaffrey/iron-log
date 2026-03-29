import type { ProgramExercise, DayType } from './types'

export const DAY_CONFIG: Record<DayType, { label: string; subtitle: string; description: string }> = {
  tuesday: {
    label: 'Heavy Day',
    subtitle: 'TUESDAY',
    description: 'Strength focus. Dead-stop movements. Maximal intent.',
  },
  friday: {
    label: 'Tempo Day',
    subtitle: 'FRIDAY',
    description: 'Slow eccentric + pause. Isolations to failure. ~70% weight.',
  },
  sunday: {
    label: 'Power + Unilateral',
    subtitle: 'SUNDAY',
    description: 'Ballistic / explosive. Single-limb work.',
  },
}

export const PROGRAM: ProgramExercise[] = [
  // TUESDAY - Heavy Day
  { id: 'tue-deadlift', pattern: 'Hinge', name: 'Deadlift', sets: 4, reps: '5', notes: 'Dead stop from floor', dayType: 'tuesday' },
  { id: 'tue-pin-press', pattern: 'Push', name: 'Pin Press', sets: 4, reps: '5', notes: 'Dead stop, heavy', dayType: 'tuesday' },
  { id: 'tue-bb-row', pattern: 'Pull', name: 'Barbell Row', sets: 4, reps: '6-8', notes: '', dayType: 'tuesday' },
  { id: 'tue-back-squat', pattern: 'Squat', name: 'Back Squat', sets: 4, reps: '6-8', notes: '', dayType: 'tuesday' },
  { id: 'tue-farmers-walk', pattern: 'Carry', name: "Farmer's Walk", sets: 3, reps: '40yd', notes: '', dayType: 'tuesday' },
  { id: 'tue-pallof', pattern: 'Rotate', name: 'Pallof Press', sets: 3, reps: '10/side', notes: '', dayType: 'tuesday' },

  // FRIDAY - Tempo Day
  { id: 'fri-front-squat', pattern: 'Squat', name: 'Front Squat', sets: 3, reps: '8', notes: 'Tempo: 3-1-0', dayType: 'friday' },
  { id: 'fri-db-bench', pattern: 'Push', name: 'DB Bench Press', sets: 3, reps: '8', notes: 'Tempo: 3-1-0', dayType: 'friday' },
  { id: 'fri-rdl', pattern: 'Hinge', name: 'RDL', sets: 3, reps: '8', notes: 'Tempo: 3-1-0', dayType: 'friday' },
  { id: 'fri-cable-row', pattern: 'Pull', name: 'Cable Row', sets: 3, reps: '8', notes: 'Tempo: 3-1-0', dayType: 'friday' },
  { id: 'fri-suitcase', pattern: 'Carry', name: 'Suitcase Carry', sets: 3, reps: '40yd/side', notes: '', dayType: 'friday' },
  { id: 'fri-woodchop', pattern: 'Rotate', name: 'Cable Woodchop', sets: 3, reps: '10/side', notes: '', dayType: 'friday' },
  { id: 'fri-leg-ext', pattern: 'Isolation', name: 'Leg Extension', sets: 3, reps: '12', notes: 'To failure', dayType: 'friday' },
  { id: 'fri-curl', pattern: 'Isolation', name: 'Bicep Curl', sets: 3, reps: '12', notes: 'To failure', dayType: 'friday' },
  { id: 'fri-lat-raise', pattern: 'Isolation', name: 'Lateral Raise', sets: 3, reps: '15', notes: 'To failure', dayType: 'friday' },

  // SUNDAY - Power + Unilateral
  { id: 'sun-bss', pattern: 'Squat', name: 'Bulgarian Split Squat', sets: 4, reps: '8/leg', notes: 'Unilateral', dayType: 'sunday' },
  { id: 'sun-kb-swing', pattern: 'Hinge', name: 'KB Swing', sets: 4, reps: '10', notes: 'Ballistic', dayType: 'sunday' },
  { id: 'sun-med-pass', pattern: 'Push', name: 'Med Ball Chest Pass', sets: 3, reps: '8', notes: 'Ballistic/power', dayType: 'sunday' },
  { id: 'sun-sa-row', pattern: 'Pull', name: 'Single-Arm DB Row', sets: 4, reps: '8/arm', notes: 'Unilateral', dayType: 'sunday' },
  { id: 'sun-jump-squat', pattern: 'Power', name: 'Jump Squat', sets: 3, reps: '5', notes: 'Ballistic', dayType: 'sunday' },
  { id: 'sun-oh-carry', pattern: 'Carry', name: 'Overhead Carry', sets: 3, reps: '40yd', notes: '', dayType: 'sunday' },
  { id: 'sun-med-throw', pattern: 'Rotate', name: 'Med Ball Rotational Throw', sets: 3, reps: '6/side', notes: 'Ballistic', dayType: 'sunday' },
]

export function getExercisesForDay(dayType: DayType): ProgramExercise[] {
  return PROGRAM.filter((e) => e.dayType === dayType)
}

export function getTodayDayType(): DayType {
  const day = new Date().getDay()
  if (day === 2) return 'tuesday'
  if (day === 5) return 'friday'
  if (day === 0) return 'sunday'
  // Default to nearest upcoming day
  if (day === 1) return 'tuesday'
  if (day === 3 || day === 4) return 'friday'
  if (day === 6) return 'sunday'
  return 'tuesday'
}

export function getWeightIncrement(_exerciseId: string): number {
  return 5
}
