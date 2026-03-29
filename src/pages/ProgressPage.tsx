import { useState } from 'react'
import { motion } from 'framer-motion'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { format } from 'date-fns'
import { useWorkouts } from '../hooks/useWorkouts'
import { PROGRAM } from '../program'

export default function ProgressPage() {
  const { getExerciseHistory, prs } = useWorkouts()
  const [selectedExercise, setSelectedExercise] = useState(PROGRAM[0].id)

  const exerciseNames = PROGRAM.map((e) => ({ id: e.id, name: e.name }))
  const history = getExerciseHistory(selectedExercise)
  const exercisePRs = prs.filter((pr) => pr.exerciseId === selectedExercise)
  const selectedName = PROGRAM.find((e) => e.id === selectedExercise)?.name ?? ''

  const chartData = history.map((h) => ({
    date: format(new Date(h.date), 'M/d'),
    weight: h.maxWeight,
    volume: h.totalVolume,
  }))

  const maxWeight = exercisePRs.length > 0 ? Math.max(...exercisePRs.map((pr) => pr.weight)) : null

  return (
    <motion.div className="page progress-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="page-title">Progress</h1>

      <div className="exercise-selector">
        <select
          value={selectedExercise}
          onChange={(e) => setSelectedExercise(e.target.value)}
          className="exercise-select"
        >
          {exerciseNames.map((ex) => (
            <option key={ex.id} value={ex.id}>{ex.name}</option>
          ))}
        </select>
      </div>

      {maxWeight && (
        <motion.div
          className="pr-banner"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div className="pr-label">Personal Record</div>
          <div className="pr-value">{maxWeight} lb</div>
          <div className="pr-detail">
            {exercisePRs
              .sort((a, b) => b.weight - a.weight)
              .slice(0, 3)
              .map((pr, i) => (
                <span key={i} className="pr-chip">
                  {pr.weight}x{pr.reps} ({format(new Date(pr.date), 'M/d')})
                </span>
              ))}
          </div>
        </motion.div>
      )}

      <div className="chart-section">
        <h3 className="section-label">Weight Over Time</h3>
        {chartData.length > 1 ? (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a1a',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  dot={{ fill: 'var(--accent)', r: 4 }}
                  activeDot={{ r: 6, fill: 'var(--accent)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-chart">
            <p>Log at least 2 sessions of {selectedName} to see progress</p>
          </div>
        )}
      </div>

      <div className="chart-section">
        <h3 className="section-label">Volume Over Time</h3>
        {chartData.length > 1 ? (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a1a',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="volume"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  dot={{ fill: '#6366f1', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-chart">
            <p>Need more data to show volume trend</p>
          </div>
        )}
      </div>

      {prs.length > 0 && (
        <div className="all-prs-section">
          <h3 className="section-label">All PRs</h3>
          <div className="pr-grid">
            {Array.from(new Set(prs.map((pr) => pr.exerciseId))).map((exId) => {
              const exPRs = prs.filter((pr) => pr.exerciseId === exId)
              const topPR = exPRs.sort((a, b) => b.weight - a.weight)[0]
              return (
                <motion.div
                  key={exId}
                  className="pr-card"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedExercise(exId)}
                >
                  <div className="pr-card-name">{topPR.exerciseName}</div>
                  <div className="pr-card-weight">{topPR.weight} lb</div>
                  <div className="pr-card-date">{format(new Date(topPR.date), 'MMM d')}</div>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}
    </motion.div>
  )
}
