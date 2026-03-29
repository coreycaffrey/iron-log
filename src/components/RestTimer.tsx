import { motion, AnimatePresence } from 'framer-motion'
import { useRestTimer } from '../hooks/useRestTimer'

const PRESETS = [60, 90, 120, 180]

interface Props {
  onClose: () => void
}

export default function RestTimer({ onClose }: Props) {
  const { isRunning, timeLeft, progress, start, stop, reset } = useRestTimer(90)

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  return (
    <AnimatePresence>
      <motion.div
        className="rest-timer-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="rest-timer-card"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="rest-timer-header">
            <h3>Rest Timer</h3>
            <button className="close-btn" onClick={onClose}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
              </svg>
            </button>
          </div>

          <div className="timer-ring-container">
            <svg className="timer-ring" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" fill="none" stroke="var(--surface-2)" strokeWidth="6" />
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 54}`}
                strokeDashoffset={`${2 * Math.PI * 54 * (1 - progress)}`}
                transform="rotate(-90 60 60)"
                style={{ transition: 'stroke-dashoffset 0.3s ease' }}
              />
            </svg>
            <div className="timer-display">
              <span className="timer-digits">
                {minutes}:{seconds.toString().padStart(2, '0')}
              </span>
            </div>
          </div>

          <div className="timer-presets">
            {PRESETS.map((p) => (
              <button
                key={p}
                className={`preset-btn ${!isRunning && timeLeft === p ? 'active' : ''}`}
                onClick={() => { stop(); start(p); }}
              >
                {p >= 60 ? `${p / 60}m` : `${p}s`}
              </button>
            ))}
          </div>

          <div className="timer-controls">
            {!isRunning && timeLeft > 0 ? (
              <button className="timer-btn start" onClick={() => start(timeLeft)}>
                Start
              </button>
            ) : isRunning ? (
              <button className="timer-btn pause" onClick={stop}>
                Pause
              </button>
            ) : (
              <button className="timer-btn start" onClick={reset}>
                Reset
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
