export type DayType = 'tuesday' | 'friday' | 'sunday'

export interface ProgramExercise {
  id: string
  pattern: string
  name: string
  sets: number
  reps: string
  notes: string
  dayType: DayType
}

export interface WorkoutSet {
  setNumber: number
  weight: number
  reps: number
  completed: boolean
  timestamp?: number
}

export interface ExerciseLog {
  exerciseId: string
  exerciseName: string
  sets: WorkoutSet[]
  notes: string
}

export interface WorkoutSession {
  id?: number
  dayType: DayType
  date: string // ISO date string YYYY-MM-DD
  startTime: number
  endTime?: number
  exercises: ExerciseLog[]
  completed: boolean
}

export interface PersonalRecord {
  id?: number
  exerciseId: string
  exerciseName: string
  weight: number
  reps: number
  date: string
  sessionId: number
}

export interface ConditioningLog {
  id?: number
  date: string
  duration: number // minutes
  type: 'zone2' | 'vo2max' | 'hiit'
  notes: string
}
