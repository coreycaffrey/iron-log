import { motion } from 'framer-motion'
import type { WorkoutSet } from '../types'
import WeightInput from './WeightInput'

interface Props {
  set: WorkoutSet
  targetReps: string
  onUpdate: (set: WorkoutSet) => void
}

export default function SetRow({ set, targetReps, onUpdate }: Props) {
  const repsNum = parseInt(targetReps) || set.reps

  return (
    <motion.div
      className={`set-row ${set.completed ? 'completed' : ''}`}
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <div className="set-number">Set {set.setNumber}</div>
      <WeightInput value={set.weight} onChange={(w) => onUpdate({ ...set, weight: w })} />
      <div className="reps-control">
        <motion.button
          className="reps-btn"
          whileTap={{ scale: 0.9 }}
          onClick={() => onUpdate({ ...set, reps: Math.max(1, set.reps - 1) })}
        >
          -
        </motion.button>
        <span className="reps-display">
          {set.reps}
          <span className="reps-target">/{repsNum}</span>
        </span>
        <motion.button
          className="reps-btn"
          whileTap={{ scale: 0.9 }}
          onClick={() => onUpdate({ ...set, reps: set.reps + 1 })}
        >
          +
        </motion.button>
      </div>
      <motion.button
        className={`complete-btn ${set.completed ? 'done' : ''}`}
        whileTap={{ scale: 0.85 }}
        onClick={() => onUpdate({ ...set, completed: !set.completed, timestamp: Date.now() })}
      >
        {set.completed ? (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
          </svg>
        ) : (
          <div className="check-empty" />
        )}
      </motion.button>
    </motion.div>
  )
}
