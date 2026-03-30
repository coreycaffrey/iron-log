import { motion } from 'framer-motion'
import { useLiveQuery } from 'dexie-react-hooks'
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns'
import { useNavigate } from 'react-router-dom'
import { db } from '../db'
import { getTodayDayType, DAY_CONFIG } from '../program'
import { isDueToday, getTimingLabel } from '../peptides'
import type { PeptideProtocol } from '../types'

export default function DashboardPage() {
  const navigate = useNavigate()
  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')

  // Weight
  const latestWeight = useLiveQuery(() =>
    db.weightEntries.orderBy('date').reverse().first()
  )
  const recentWeights = useLiveQuery(() =>
    db.weightEntries.orderBy('date').reverse().limit(7).toArray()
  )
  const avg7 = recentWeights && recentWeights.length > 0
    ? recentWeights.reduce((s, w) => s + w.weight, 0) / recentWeights.length
    : null
  const weightTrend = latestWeight && avg7
    ? latestWeight.weight - avg7
    : null

  // Food
  const todayFood = useLiveQuery(() =>
    db.foodEntries.where('date').equals(todayStr).toArray()
  ) ?? []
  const settings = useLiveQuery(() => db.settings.toArray())
  const userSettings = settings?.[0]
  const totalCal = todayFood.reduce((s, f) => s + f.calories, 0)
  const totalP = todayFood.reduce((s, f) => s + f.protein, 0)
  const totalC = todayFood.reduce((s, f) => s + f.carbs, 0)
  const totalF = todayFood.reduce((s, f) => s + f.fat, 0)

  // Peptides
  const protocols = useLiveQuery(() =>
    db.peptideProtocols.where('active').equals(1).toArray()
  ) ?? []
  const todayPeptideLogs = useLiveQuery(() =>
    db.peptideLogs.where('date').equals(todayStr).toArray()
  ) ?? []

  const dueProtocols = protocols.filter((p) => isDueToday(p))
  const takenIds = new Set(todayPeptideLogs.filter((l) => l.taken).map((l) => l.protocolId))

  // Training
  const dayType = getTodayDayType()
  const dayConfig = DAY_CONFIG[dayType]
  const todayWorkout = useLiveQuery(() =>
    db.workouts.where('date').equals(todayStr).first()
  )

  // Rides this week
  const todayRide = useLiveQuery(() =>
    db.conditioning.where('date').equals(todayStr).first()
  )

  // Weekly summary
  const weekStart = startOfWeek(today)
  const weekEnd = endOfWeek(today)
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })
  const weekWorkouts = useLiveQuery(() =>
    db.workouts.where('date').between(
      format(weekStart, 'yyyy-MM-dd'),
      format(weekEnd, 'yyyy-MM-dd'),
      true, true
    ).toArray()
  ) ?? []
  const weekRides = useLiveQuery(() =>
    db.conditioning.where('date').between(
      format(weekStart, 'yyyy-MM-dd'),
      format(weekEnd, 'yyyy-MM-dd'),
      true, true
    ).toArray()
  ) ?? []

  const workoutDates = new Set(weekWorkouts.map((w) => w.date))
  const rideDates = new Set(weekRides.map((r) => r.date))

  const calTarget = userSettings?.calorieTarget ?? 2500

  return (
    <motion.div className="page dashboard-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="dash-header">
        <span className="dash-date">{format(today, 'EEEE, MMM d')}</span>
        <h1 className="dash-title">Dashboard</h1>
      </div>

      {/* Weight Card */}
      <div className="dash-card dash-weight-card" onClick={() => navigate('/progress')}>
        <div className="dash-card-label">Weight</div>
        <div className="dash-weight-row">
          <span className="dash-weight-value">
            {latestWeight ? `${latestWeight.weight}` : '---'}
          </span>
          <span className="dash-weight-unit">lb</span>
          {weightTrend !== null && (
            <span className={`dash-trend ${weightTrend < 0 ? 'down' : 'up'}`}>
              {weightTrend < 0 ? '\u2193' : '\u2191'} {Math.abs(weightTrend).toFixed(1)}
            </span>
          )}
        </div>
        {avg7 && <div className="dash-weight-avg">7-day avg: {avg7.toFixed(1)} lb</div>}
      </div>

      {/* Calories Card */}
      <div className="dash-card dash-cal-card" onClick={() => navigate('/eat')}>
        <div className="dash-card-label">Calories</div>
        <div className="dash-cal-row">
          <span className="dash-cal-value">{totalCal}</span>
          <span className="dash-cal-target">/ {calTarget}</span>
        </div>
        <div className="dash-macro-bars">
          <div className="dash-macro">
            <div className="dash-macro-bar-bg">
              <div className="dash-macro-bar-fill protein" style={{ width: `${Math.min(100, (totalP / (userSettings?.proteinTarget ?? 180)) * 100)}%` }} />
            </div>
            <span className="dash-macro-label">P {totalP}g</span>
          </div>
          <div className="dash-macro">
            <div className="dash-macro-bar-bg">
              <div className="dash-macro-bar-fill carbs" style={{ width: `${Math.min(100, (totalC / (userSettings?.carbTarget ?? 250)) * 100)}%` }} />
            </div>
            <span className="dash-macro-label">C {totalC}g</span>
          </div>
          <div className="dash-macro">
            <div className="dash-macro-bar-bg">
              <div className="dash-macro-bar-fill fat" style={{ width: `${Math.min(100, (totalF / (userSettings?.fatTarget ?? 80)) * 100)}%` }} />
            </div>
            <span className="dash-macro-label">F {totalF}g</span>
          </div>
        </div>
      </div>

      {/* Peptides Card */}
      <div className="dash-card dash-peptide-card" onClick={() => navigate('/peptides')}>
        <div className="dash-card-label">Peptides</div>
        {dueProtocols.length === 0 ? (
          <div className="dash-peptide-empty">No peptides due today</div>
        ) : (
          <div className="dash-peptide-list">
            {dueProtocols.map((p: PeptideProtocol) => {
              const taken = takenIds.has(p.id!)
              return (
                <div key={p.id} className={`dash-peptide-item ${taken ? 'taken' : 'due'}`}>
                  <div className={`dash-peptide-dot ${taken ? 'taken' : 'due'}`} />
                  <span className="dash-peptide-name">{p.name}</span>
                  <span className="dash-peptide-timing">{getTimingLabel(p.timing)}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Training Card */}
      <div className="dash-card dash-train-card" onClick={() => navigate('/train')}>
        <div className="dash-card-label">Training</div>
        {todayWorkout?.completed ? (
          <div className="dash-train-done">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
            {dayConfig.label} Complete
          </div>
        ) : todayRide ? (
          <div className="dash-train-done">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
            Ride Logged
          </div>
        ) : (
          <div className="dash-train-today">
            <span className="dash-train-label">{dayConfig.label}</span>
            <span className="dash-train-desc">{dayConfig.description}</span>
          </div>
        )}
      </div>

      {/* Weekly Strip */}
      <div className="dash-week-strip">
        <div className="dash-card-label">This Week</div>
        <div className="dash-week-days">
          {weekDays.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd')
            const hasWorkout = workoutDates.has(dateStr)
            const hasRide = rideDates.has(dateStr)
            const isToday = isSameDay(day, today)
            return (
              <div key={dateStr} className={`dash-week-day ${isToday ? 'today' : ''}`}>
                <span className="dash-week-day-label">{format(day, 'EEE')[0]}</span>
                <div className="dash-week-day-icon">
                  {hasWorkout && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--accent)">
                      <path d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z" />
                    </svg>
                  )}
                  {hasRide && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--success)">
                      <path d="M15.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM5 12c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0 8.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5zm14.5-3.5c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0 8.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z" />
                    </svg>
                  )}
                  {!hasWorkout && !hasRide && <div className="dash-week-day-empty" />}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
