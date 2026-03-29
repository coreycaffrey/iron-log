import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameMonth, isToday } from 'date-fns'
import { useWorkouts } from '../hooks/useWorkouts'
import { DAY_CONFIG } from '../program'
import type { WorkoutSession } from '../types'

export default function HistoryPage() {
  const { sessions, deleteSession } = useWorkouts()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedSession, setSelectedSession] = useState<WorkoutSession | null>(null)

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPad = getDay(monthStart)

  const sessionDates = new Set(sessions.map((s) => s.date))

  function prevMonth() {
    setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1))
  }
  function nextMonth() {
    setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1))
  }

  return (
    <motion.div className="page history-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="page-title">History</h1>

      <div className="calendar-nav">
        <button className="cal-nav-btn" onClick={prevMonth}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
          </svg>
        </button>
        <span className="cal-month-label">{format(currentMonth, 'MMMM yyyy')}</span>
        <button className="cal-nav-btn" onClick={nextMonth}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
          </svg>
        </button>
      </div>

      <div className="calendar-grid">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <div key={d} className="cal-header">{d}</div>
        ))}
        {Array.from({ length: startPad }).map((_, i) => (
          <div key={`pad-${i}`} className="cal-day empty" />
        ))}
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const hasWorkout = sessionDates.has(dateStr)
          const session = sessions.find((s) => s.date === dateStr)
          return (
            <button
              key={dateStr}
              className={`cal-day ${hasWorkout ? 'has-workout' : ''} ${isToday(day) ? 'today' : ''} ${!isSameMonth(day, currentMonth) ? 'other-month' : ''}`}
              onClick={() => session && setSelectedSession(session)}
            >
              <span>{format(day, 'd')}</span>
              {hasWorkout && <div className="cal-dot" />}
            </button>
          )
        })}
      </div>

      <div className="session-list">
        <h3 className="section-label">Sessions</h3>
        {sessions
          .filter((s) => {
            const d = new Date(s.date)
            return d >= monthStart && d <= monthEnd
          })
          .map((s) => (
            <motion.div
              key={s.id}
              className="session-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedSession(s)}
            >
              <div className="session-card-top">
                <span className="session-day-tag">{DAY_CONFIG[s.dayType].label}</span>
                <span className="session-date">{format(new Date(s.date), 'EEE, MMM d')}</span>
              </div>
              <div className="session-card-stats">
                <span>{s.exercises.length} exercises</span>
                <span className="dot-sep" />
                <span>
                  {s.exercises.reduce((sum, e) => sum + e.sets.filter((st) => st.completed).length, 0)} sets
                </span>
                <span className="dot-sep" />
                <span>
                  {Math.round(
                    s.exercises.reduce(
                      (sum, e) => sum + e.sets.filter((st) => st.completed).reduce((v, st) => v + st.weight * st.reps, 0),
                      0
                    ) / 1000
                  )}k lb vol
                </span>
              </div>
            </motion.div>
          ))}
      </div>

      <AnimatePresence>
        {selectedSession && (
          <motion.div
            className="session-detail-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSession(null)}
          >
            <motion.div
              className="session-detail-card"
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="session-detail-header">
                <div>
                  <h3>{DAY_CONFIG[selectedSession.dayType].label}</h3>
                  <span className="session-detail-date">
                    {format(new Date(selectedSession.date), 'EEEE, MMM d, yyyy')}
                  </span>
                </div>
                <button className="close-btn" onClick={() => setSelectedSession(null)}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                  </svg>
                </button>
              </div>

              <div className="session-detail-exercises">
                {selectedSession.exercises.map((ex) => (
                  <div key={ex.exerciseId} className="session-exercise">
                    <div className="session-exercise-name">{ex.exerciseName}</div>
                    <div className="session-exercise-sets">
                      {ex.sets
                        .filter((s) => s.completed)
                        .map((s, i) => (
                          <span key={i} className="set-badge">
                            {s.weight}x{s.reps}
                          </span>
                        ))}
                    </div>
                  </div>
                ))}
              </div>

              <button
                className="delete-session-btn"
                onClick={async () => {
                  if (selectedSession.id) {
                    await deleteSession(selectedSession.id)
                    setSelectedSession(null)
                  }
                }}
              >
                Delete Session
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
