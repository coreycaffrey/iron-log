import Dexie, { type Table } from 'dexie'
import type { WorkoutSession, PersonalRecord, ConditioningLog, FoodEntry, PeptideProtocol, PeptideLog, WeightEntry, UserSettings } from './types'

class IronLogDB extends Dexie {
  workouts!: Table<WorkoutSession, number>
  personalRecords!: Table<PersonalRecord, number>
  conditioning!: Table<ConditioningLog, number>
  foodEntries!: Table<FoodEntry, number>
  peptideProtocols!: Table<PeptideProtocol, number>
  peptideLogs!: Table<PeptideLog, number>
  weightEntries!: Table<WeightEntry, number>
  settings!: Table<UserSettings, number>

  constructor() {
    super('IronLogDB')
    this.version(1).stores({
      workouts: '++id, dayType, date, completed',
      personalRecords: '++id, exerciseId, date, weight',
      conditioning: '++id, date, type',
    })
    this.version(2).stores({
      workouts: '++id, dayType, date, completed',
      personalRecords: '++id, exerciseId, date, weight',
      conditioning: '++id, date, type',
      foodEntries: '++id, date, timestamp',
      peptideProtocols: '++id, name, active',
      peptideLogs: '++id, protocolId, date',
      weightEntries: '++id, date',
      settings: '++id',
    })
  }
}

export const db = new IronLogDB()

// Ensure default settings exist
export async function ensureDefaults() {
  const count = await db.settings.count()
  if (count === 0) {
    await db.settings.add({
      calorieTarget: 2500,
      proteinTarget: 180,
      carbTarget: 250,
      fatTarget: 80,
    })
  }
}
