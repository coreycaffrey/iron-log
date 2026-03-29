import { motion } from 'framer-motion'

interface Props {
  value: number
  onChange: (val: number) => void
  increment?: number
}

export default function WeightInput({ value, onChange, increment = 5 }: Props) {
  return (
    <div className="weight-input">
      <motion.button
        className="weight-btn minus"
        whileTap={{ scale: 0.9 }}
        onClick={() => onChange(Math.max(0, value - increment))}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 13H5v-2h14v2z" />
        </svg>
      </motion.button>
      <div className="weight-display">
        <input
          type="number"
          inputMode="numeric"
          value={value || ''}
          onChange={(e) => onChange(Number(e.target.value) || 0)}
          className="weight-number-input"
        />
        <span className="weight-unit">lb</span>
      </div>
      <motion.button
        className="weight-btn plus"
        whileTap={{ scale: 0.9 }}
        onClick={() => onChange(value + increment)}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
        </svg>
      </motion.button>
    </div>
  )
}
