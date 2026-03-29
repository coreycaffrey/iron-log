import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import type { WorkoutSession, PersonalRecord } from '../types'

export function useWorkouts() {
  const sessions = useLiveQuery(() => db.workouts.orderBy('date').reverse().toArray()) ?? []
  const prs = useLiveQuery(() => db.personalRecords.toArray()) ?? []

  async function saveSession(session: WorkoutSession): Promise<number> {
    const id = await db.workouts.put(session)
    // Check for PRs
    for (const exercise of session.exercises) {
      for (const set of exercise.sets) {
        if (!set.completed || set.weight === 0) continue
        const existingPR = await db.personalRecords
          .where('exerciseId')
          .equals(exercise.exerciseId)
          .and((pr) => pr.reps === set.reps)
          .first()

        if (!existingPR || set.weight > existingPR.weight) {
          if (existingPR?.id) {
            await db.personalRecords.update(existingPR.id, {
              weight: set.weight,
              date: session.date,
              sessionId: id,
            })
          } else {
            await db.personalRecords.add({
              exerciseId: exercise.exerciseId,
              exerciseName: exercise.exerciseName,
              weight: set.weight,
              reps: set.reps,
              date: session.date,
              sessionId: id,
            })
          }
        }
      }
    }
    return id
  }

  async function deleteSession(id: number) {
    await db.workouts.delete(id)
  }

  function getExerciseHistory(exerciseId: string): { date: string; maxWeight: number; totalVolume: number }[] {
    const history: { date: string; maxWeight: number; totalVolume: number }[] = []
    for (const session of sessions) {
      const ex = session.exercises.find((e) => e.exerciseId === exerciseId)
      if (!ex) continue
      const completedSets = ex.sets.filter((s) => s.completed)
      if (completedSets.length === 0) continue
      const maxWeight = Math.max(...completedSets.map((s) => s.weight))
      const totalVolume = completedSets.reduce((sum, s) => sum + s.weight * s.reps, 0)
      history.push({ date: session.date, maxWeight, totalVolume })
    }
    return history.reverse()
  }

  function getPRForExercise(exerciseId: string): PersonalRecord[] {
    return prs.filter((pr) => pr.exerciseId === exerciseId)
  }

  return { sessions, prs, saveSession, deleteSession, getExerciseHistory, getPRForExercise }
}
