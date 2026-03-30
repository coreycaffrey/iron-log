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
  type: 'zone2' | 'vo2max' | 'hiit' | 'fun'
  distance?: number // miles, optional
  route?: string
  notes: string
}

// Food logging
export interface FoodItem {
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface FoodEntry {
  id?: number
  date: string // YYYY-MM-DD
  description: string
  calories: number
  protein: number
  carbs: number
  fat: number
  items: FoodItem[]
  timestamp: number
}

// Peptide tracking
export interface PeptideProtocol {
  id?: number
  name: string
  dosage: string
  frequency: string
  timing: 'morning' | 'pre-ride' | 'bedtime'
  notes: string
  active: boolean
  cycleOn?: number // days on
  cycleOff?: number // days off
  cycleStartDate?: string // ISO date when cycle started
}

export interface PeptideLog {
  id?: number
  protocolId: number
  protocolName: string
  date: string
  taken: boolean
  timestamp?: number
}

// Weight tracking
export interface WeightEntry {
  id?: number
  date: string
  weight: number
  timestamp: number
}

// Settings
export interface UserSettings {
  id?: number
  calorieTarget: number
  proteinTarget: number
  carbTarget: number
  fatTarget: number
  weightGoal?: number
  apiKey?: string
}
