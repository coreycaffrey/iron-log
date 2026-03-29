import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import { getTodayDayType, DAY_CONFIG, getExercisesForDay } from '../program'
import { useWorkouts } from '../hooks/useWorkouts'
import type { WorkoutSession, WorkoutSet } from '../types'
import SetRow from '../components/SetRow'
import RestTimer from '../components/RestTimer'

export default function TodayPage() {
  const navigate = useNavigate()
  const dayType = getTodayDayType()
  const config = DAY_CONFIG[dayType]
  const exercises = getExercisesForDay(dayType)
  const { sessions, saveSession } = useWorkouts()

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const existingSession = sessions.find((s) => s.date === todayStr && s.dayType === dayType)

  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null)
  const [currentExIdx, setCurrentExIdx] = useState(0)
  const [showTimer, setShowTimer] = useState(false)

  useEffect(() => {
    if (existingSession && !activeSession) {
      setActiveSession(existingSession)
    }
  }, [existingSession, activeSession])

  function startWorkout() {
    const session: WorkoutSession = {
      dayType,
      date: todayStr,
      startTime: Date.now(),
      completed: false,
      exercises: exercises.map((ex) => ({
        exerciseId: ex.id,
        exerciseName: ex.name,
        sets: Array.from({ length: ex.sets }, (_, i) => ({
          setNumber: i + 1,
          weight: 0,
          reps: parseInt(ex.reps) || 0,
          completed: false,
        })),
        notes: '',
      })),
    }
    setActiveSession(session)
    setCurrentExIdx(0)
  }

  async function updateSet(exIdx: number, setIdx: number, updated: WorkoutSet) {
    if (!activeSession) return
    const newSession = { ...activeSession }
    newSession.exercises = [...newSession.exercises]
    newSession.exercises[exIdx] = { ...newSession.exercises[exIdx] }
    newSession.exercises[exIdx].sets = [...newSession.exercises[exIdx].sets]
    newSession.exercises[exIdx].sets[setIdx] = updated

    // Auto-fill weight from previous set
    if (updated.weight > 0 && setIdx < newSession.exercises[exIdx].sets.length - 1) {
      for (let i = setIdx + 1; i < newSession.exercises[exIdx].sets.length; i++) {
        if (newSession.exercises[exIdx].sets[i].weight === 0) {
          newSession.exercises[exIdx].sets[i] = {
            ...newSession.exercises[exIdx].sets[i],
            weight: updated.weight,
          }
        }
      }
    }

    setActiveSession(newSession)
    await saveSession(newSession)

    // If set was just completed and there's a next set or exercise, show timer
    if (updated.completed && !showTimer) {
      setShowTimer(true)
    }
  }

  async function finishWorkout() {
    if (!activeSession) return
    const finished = { ...activeSession, completed: true, endTime: Date.now() }
    await saveSession(finished)
    setActiveSession(null)
    navigate('/history')
  }

  const currentEx = activeSession?.exercises[currentExIdx]
  const programEx = exercises[currentExIdx]
  const allSetsComplete = activeSession?.exercises.every((ex) => ex.sets.every((s) => s.completed))

  if (!activeSession) {
    return (
      <motion.div className="page today-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="today-hero">
          <span className="today-date">{format(new Date(), 'EEEE, MMM d')}</span>
          <h1 className="today-title">{config.label}</h1>
          <p className="today-subtitle">{config.description}</p>
        </div>

        <div className="today-exercises">
          {exercises.map((ex, i) => (
            <motion.div
              key={ex.id}
              className="today-exercise-preview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <span className="exercise-pattern">{ex.pattern}</span>
              <span className="exercise-name">{ex.name}</span>
              <span className="exercise-scheme">{ex.sets}x{ex.reps}</span>
            </motion.div>
          ))}
        </div>

        {existingSession?.completed ? (
          <div className="workout-done-badge">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
            Workout Complete
          </div>
        ) : (
          <motion.button
            className="start-workout-btn"
            whileTap={{ scale: 0.97 }}
            onClick={startWorkout}
          >
            {existingSession ? 'Continue Workout' : 'Start Workout'}
          </motion.button>
        )}

        {sessions.length > 0 && (
          <div className="recent-section">
            <h3 className="section-label">Recent</h3>
            {sessions.slice(0, 3).map((s) => (
              <div key={s.id} className="recent-session">
                <span className="recent-day">{DAY_CONFIG[s.dayType].label}</span>
                <span className="recent-date">{format(new Date(s.date), 'MMM d')}</span>
                <span className={`recent-status ${s.completed ? 'done' : 'partial'}`}>
                  {s.completed ? 'Complete' : 'Partial'}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    )
  }

  return (
    <motion.div className="page workout-active" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="workout-header">
        <div className="workout-header-info">
          <span className="workout-day-label">{config.label}</span>
          <span className="workout-exercise-counter">
            {currentExIdx + 1} / {exercises.length}
          </span>
        </div>
        <div className="workout-nav-row">
          <button
            className="workout-nav-btn"
            disabled={currentExIdx === 0}
            onClick={() => setCurrentExIdx((i) => i - 1)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
            </svg>
          </button>
          <h2 className="current-exercise-name">{currentEx?.exerciseName}</h2>
          <button
            className="workout-nav-btn"
            disabled={currentExIdx === exercises.length - 1}
            onClick={() => setCurrentExIdx((i) => i + 1)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
            </svg>
          </button>
        </div>
        {programEx?.notes && <div className="exercise-notes-badge">{programEx.notes}</div>}
      </div>

      <div className="sets-container">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentExIdx}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.2 }}
          >
            {currentEx?.sets.map((set, si) => (
              <SetRow
                key={si}
                set={set}
                targetReps={programEx?.reps ?? '0'}
                onUpdate={(updated) => updateSet(currentExIdx, si, updated)}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="workout-bottom-bar">
        <button className="timer-toggle-btn" onClick={() => setShowTimer(true)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42C16.07 4.74 14.12 4 12 4c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z" />
          </svg>
          Rest
        </button>

        <div className="exercise-dots">
          {exercises.map((_, i) => {
            const ex = activeSession.exercises[i]
            const allDone = ex?.sets.every((s) => s.completed)
            const someDone = ex?.sets.some((s) => s.completed)
            return (
              <button
                key={i}
                className={`exercise-dot ${i === currentExIdx ? 'current' : ''} ${allDone ? 'done' : someDone ? 'partial' : ''}`}
                onClick={() => setCurrentExIdx(i)}
              />
            )
          })}
        </div>

        {allSetsComplete && (
          <motion.button
            className="finish-workout-btn"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileTap={{ scale: 0.95 }}
            onClick={finishWorkout}
          >
            Finish
          </motion.button>
        )}
      </div>

      {showTimer && <RestTimer onClose={() => setShowTimer(false)} />}
    </motion.div>
  )
}
