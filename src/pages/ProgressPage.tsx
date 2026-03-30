import { useState } from 'react'
import { motion } from 'framer-motion'
import { useLiveQuery } from 'dexie-react-hooks'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area } from 'recharts'
import { format, subDays, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns'
import { db } from '../db'
import { useWorkouts } from '../hooks/useWorkouts'
import { PROGRAM } from '../program'

type Tab = 'weight' | 'lifts' | 'rides'

export default function ProgressPage() {
  const [tab, setTab] = useState<Tab>('weight')

  return (
    <motion.div className="page progress-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="page-title">Progress</h1>

      <div className="progress-tabs">
        {(['weight', 'lifts', 'rides'] as Tab[]).map((t) => (
          <button
            key={t}
            className={`progress-tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'weight' ? 'Weight' : t === 'lifts' ? 'Lifts' : 'Rides'}
          </button>
        ))}
      </div>

      {tab === 'weight' && <WeightTab />}
      {tab === 'lifts' && <LiftsTab />}
      {tab === 'rides' && <RidesTab />}
    </motion.div>
  )
}

function WeightTab() {
  const [showInput, setShowInput] = useState(false)
  const [weightVal, setWeightVal] = useState('')
  const [range, setRange] = useState<30 | 90>(30)

  const allWeights = useLiveQuery(() =>
    db.weightEntries.orderBy('date').reverse().toArray()
  ) ?? []

  const settings = useLiveQuery(() => db.settings.toArray())
  const goalWeight = settings?.[0]?.weightGoal

  const cutoff = format(subDays(new Date(), range), 'yyyy-MM-dd')
  const rangeWeights = allWeights.filter((w) => w.date >= cutoff).reverse()

  const chartData = rangeWeights.map((w, i) => {
    // Calculate 7-day moving average
    const windowStart = Math.max(0, i - 6)
    const window = rangeWeights.slice(windowStart, i + 1)
    const avg = window.reduce((s, w) => s + w.weight, 0) / window.length
    return {
      date: format(new Date(w.date + 'T12:00:00'), 'M/d'),
      weight: w.weight,
      avg: Math.round(avg * 10) / 10,
    }
  })

  const latest = allWeights[0]
  const recentSeven = allWeights.slice(0, 7)
  const avg7 = recentSeven.length > 0
    ? Math.round((recentSeven.reduce((s, w) => s + w.weight, 0) / recentSeven.length) * 10) / 10
    : null

  async function saveWeight() {
    const num = parseFloat(weightVal)
    if (isNaN(num) || num <= 0) return
    const todayStr = format(new Date(), 'yyyy-MM-dd')
    // Upsert: delete existing today entry
    const existing = await db.weightEntries.where('date').equals(todayStr).first()
    if (existing?.id) await db.weightEntries.delete(existing.id)
    await db.weightEntries.add({ date: todayStr, weight: num, timestamp: Date.now() })
    setWeightVal('')
    setShowInput(false)
  }

  return (
    <div className="weight-tab">
      {/* Current weight card */}
      <div className="wt-current-card">
        <div className="wt-current-row">
          <div>
            <div className="wt-current-label">Current</div>
            <div className="wt-current-value">{latest ? latest.weight : '---'} <span className="wt-unit">lb</span></div>
          </div>
          <div>
            <div className="wt-current-label">7-Day Avg</div>
            <div className="wt-avg-value">{avg7 ?? '---'} <span className="wt-unit">lb</span></div>
          </div>
        </div>
        {goalWeight && (
          <div className="wt-goal">Goal: {goalWeight} lb</div>
        )}
      </div>

      {/* Log weight */}
      <motion.button
        className="wt-log-btn"
        whileTap={{ scale: 0.97 }}
        onClick={() => setShowInput(!showInput)}
      >
        {showInput ? 'Cancel' : '+ Log Weight'}
      </motion.button>

      {showInput && (
        <motion.div
          className="wt-input-card"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <input
            type="number"
            inputMode="decimal"
            className="wt-input"
            placeholder="188.4"
            value={weightVal}
            onChange={(e) => setWeightVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && saveWeight()}
            autoFocus
          />
          <button className="wt-save-btn" onClick={saveWeight}>Save</button>
        </motion.div>
      )}

      {/* Range toggle */}
      <div className="wt-range-toggle">
        <button className={range === 30 ? 'active' : ''} onClick={() => setRange(30)}>30 Days</button>
        <button className={range === 90 ? 'active' : ''} onClick={() => setRange(90)}>90 Days</button>
      </div>

      {/* Chart */}
      {chartData.length > 1 ? (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <YAxis
                stroke="rgba(255,255,255,0.3)"
                fontSize={12}
                domain={['dataMin - 2', 'dataMax + 2']}
              />
              <Tooltip
                contentStyle={{
                  background: '#1a1a1a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff',
                }}
              />
              <Area
                type="monotone"
                dataKey="weight"
                stroke="var(--accent)"
                strokeWidth={2}
                fill="url(#weightGrad)"
                dot={{ fill: 'var(--accent)', r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="avg"
                stroke="rgba(255,255,255,0.4)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="empty-chart">
          <p>Log at least 2 weigh-ins to see trends</p>
        </div>
      )}

      {/* Recent entries */}
      {allWeights.length > 0 && (
        <div className="wt-recent">
          <h3 className="section-label">Recent Entries</h3>
          {allWeights.slice(0, 10).map((w) => (
            <div key={w.id} className="wt-entry">
              <span className="wt-entry-date">{format(new Date(w.date + 'T12:00:00'), 'EEE, MMM d')}</span>
              <span className="wt-entry-val">{w.weight} lb</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function LiftsTab() {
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
    <div>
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
                <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                <Line type="monotone" dataKey="weight" stroke="var(--accent)" strokeWidth={2.5} dot={{ fill: 'var(--accent)', r: 4 }} activeDot={{ r: 6, fill: 'var(--accent)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-chart"><p>Log at least 2 sessions of {selectedName} to see progress</p></div>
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
                <motion.div key={exId} className="pr-card" whileTap={{ scale: 0.97 }} onClick={() => setSelectedExercise(exId)}>
                  <div className="pr-card-name">{topPR.exerciseName}</div>
                  <div className="pr-card-weight">{topPR.weight} lb</div>
                  <div className="pr-card-date">{format(new Date(topPR.date), 'MMM d')}</div>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function RidesTab() {
  const rides = useLiveQuery(() => db.conditioning.orderBy('date').reverse().toArray()) ?? []

  const weekStart = startOfWeek(new Date())
  const weekEnd = endOfWeek(new Date())
  const thisWeekRides = rides.filter((r) =>
    isWithinInterval(new Date(r.date), { start: weekStart, end: weekEnd })
  )

  const weeklyZone2 = thisWeekRides.filter((r) => r.type === 'zone2').reduce((s, r) => s + r.duration, 0)
  const hasVO2 = thisWeekRides.some((r) => r.type === 'vo2max')
  const hasHIIT = thisWeekRides.some((r) => r.type === 'hiit')
  const zone2Target = 150

  const TYPES = [
    { value: 'zone2', label: 'Zone 2', color: '#22c55e' },
    { value: 'vo2max', label: 'VO2 Max', color: '#ef4444' },
    { value: 'hiit', label: 'HIIT', color: '#f59e0b' },
    { value: 'fun', label: 'Fun Ride', color: '#6366f1' },
  ]

  return (
    <div>
      {/* Weekly conditioning summary */}
      <div className="ride-summary-card">
        <div className="ride-summary-title">Weekly Conditioning</div>
        <div className="ride-check-row">
          <div className={`ride-check-item ${weeklyZone2 >= zone2Target ? 'done' : ''}`}>
            <div className="ride-check-icon">{weeklyZone2 >= zone2Target ? '\u2713' : ''}</div>
            <span>Zone 2: {Math.round(weeklyZone2 / 60 * 10) / 10}h / 2.5h</span>
          </div>
          <div className={`ride-check-item ${hasVO2 ? 'done' : ''}`}>
            <div className="ride-check-icon">{hasVO2 ? '\u2713' : ''}</div>
            <span>1x VO2 Max</span>
          </div>
          <div className={`ride-check-item ${hasHIIT ? 'done' : ''}`}>
            <div className="ride-check-icon">{hasHIIT ? '\u2713' : ''}</div>
            <span>1x HIIT</span>
          </div>
        </div>
        <div className="ride-z2-bar-bg">
          <div
            className="ride-z2-bar-fill"
            style={{ width: `${Math.min(100, (weeklyZone2 / zone2Target) * 100)}%` }}
          />
        </div>
      </div>

      <div className="rides-list">
        <h3 className="section-label">Recent Rides</h3>
        {rides.slice(0, 20).map((ride) => {
          const typeInfo = TYPES.find((t) => t.value === ride.type)
          return (
            <div key={ride.id} className="ride-card">
              <div className="ride-card-left">
                <div className="ride-type-dot" style={{ background: typeInfo?.color }} />
                <div>
                  <div className="ride-type-label">{typeInfo?.label}</div>
                  <div className="ride-date">{format(new Date(ride.date), 'EEE, MMM d')}</div>
                </div>
              </div>
              <div className="ride-duration">{ride.duration} min</div>
            </div>
          )
        })}
        {rides.length === 0 && <div className="empty-state">No rides logged yet</div>}
      </div>
    </div>
  )
}
