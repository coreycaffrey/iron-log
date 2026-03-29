import Dexie, { type Table } from 'dexie'
import type { WorkoutSession, PersonalRecord, ConditioningLog } from './types'

class IronLogDB extends Dexie {
  workouts!: Table<WorkoutSession, number>
  personalRecords!: Table<PersonalRecord, number>
  conditioning!: Table<ConditioningLog, number>

  constructor() {
    super('IronLogDB')
    this.version(1).stores({
      workouts: '++id, dayType, date, completed',
      personalRecords: '++id, exerciseId, date, weight',
      conditioning: '++id, date, type',
    })
  }
}

export const db = new IronLogDB()
