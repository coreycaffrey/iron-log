import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DAY_CONFIG, getExercisesForDay } from '../program'
import type { DayType } from '../types'

const DAYS: DayType[] = ['tuesday', 'friday', 'sunday']

export default function ProgramPage() {
  const [activeDay, setActiveDay] = useState<DayType>('tuesday')

  return (
    <motion.div className="page program-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="page-title">Program</h1>
      <p className="page-subtitle">7 Rules Strength Framework</p>

      <div className="day-tabs">
        {DAYS.map((day) => (
          <button
            key={day}
            className={`day-tab ${activeDay === day ? 'active' : ''}`}
            onClick={() => setActiveDay(day)}
          >
            <span className="day-tab-label">{DAY_CONFIG[day].subtitle}</span>
            <span className="day-tab-name">{DAY_CONFIG[day].label}</span>
            {activeDay === day && (
              <motion.div className="day-tab-indicator" layoutId="day-tab-indicator" />
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeDay}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.2 }}
        >
          <div className="program-description">{DAY_CONFIG[activeDay].description}</div>

          <div className="exercise-list">
            {getExercisesForDay(activeDay).map((ex, i) => (
              <motion.div
                key={ex.id}
                className="exercise-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <div className="exercise-card-top">
                  <span className="exercise-pattern-tag">{ex.pattern}</span>
                  <span className="exercise-scheme-tag">{ex.sets}x{ex.reps}</span>
                </div>
                <div className="exercise-card-name">{ex.name}</div>
                {ex.notes && <div className="exercise-card-notes">{ex.notes}</div>}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}
