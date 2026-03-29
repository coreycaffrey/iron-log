import { useState } from 'react'
import { motion } from 'framer-motion'
import { useLiveQuery } from 'dexie-react-hooks'
import { format, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns'
import { db } from '../db'
import type { ConditioningLog } from '../types'

const TYPES = [
  { value: 'zone2' as const, label: 'Zone 2', color: '#22c55e' },
  { value: 'vo2max' as const, label: 'VO2 Max', color: '#ef4444' },
  { value: 'hiit' as const, label: 'HIIT', color: '#f59e0b' },
]

export default function ConditioningPage() {
  const rides = useLiveQuery(() => db.conditioning.orderBy('date').reverse().toArray()) ?? []
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState<Omit<ConditioningLog, 'id'>>({
    date: format(new Date(), 'yyyy-MM-dd'),
    duration: 60,
    type: 'zone2',
    notes: '',
  })

  const weekStart = startOfWeek(new Date())
  const weekEnd = endOfWeek(new Date())
  const thisWeekRides = rides.filter((r) =>
    isWithinInterval(new Date(r.date), { start: weekStart, end: weekEnd })
  )
  const weeklyZone2 = thisWeekRides.filter((r) => r.type === 'zone2').reduce((sum, r) => sum + r.duration, 0)
  const weeklyTotal = thisWeekRides.reduce((sum, r) => sum + r.duration, 0)
  const zone2Target = 150 // 2.5 hours in minutes
  const zone2Progress = Math.min(weeklyZone2 / zone2Target, 1)

  async function saveRide() {
    await db.conditioning.add(formData)
    setShowForm(false)
    setFormData({ date: format(new Date(), 'yyyy-MM-dd'), duration: 60, type: 'zone2', notes: '' })
  }

  return (
    <motion.div className="page conditioning-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="page-title">Conditioning</h1>
      <p className="page-subtitle">Gravel & MTB</p>

      <div className="conditioning-stats">
        <div className="stat-card">
          <div className="stat-label">Zone 2 This Week</div>
          <div className="stat-ring-container">
            <svg className="stat-ring" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="var(--surface-2)" strokeWidth="5" />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="#22c55e"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - zone2Progress)}`}
                transform="rotate(-90 40 40)"
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            </svg>
            <div className="stat-ring-text">
              <span className="stat-value">{Math.round(weeklyZone2 / 60 * 10) / 10}h</span>
              <span className="stat-target">/ 2.5h</span>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total This Week</div>
          <div className="stat-big-value">{Math.round(weeklyTotal / 60 * 10) / 10}h</div>
          <div className="stat-detail">{thisWeekRides.length} rides</div>
        </div>
      </div>

      <motion.button className="add-ride-btn" whileTap={{ scale: 0.97 }} onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Cancel' : '+ Log Ride'}
      </motion.button>

      {showForm && (
        <motion.div
          className="ride-form"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
        >
          <div className="form-field">
            <label>Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Duration (min)</label>
            <div className="duration-input">
              <button onClick={() => setFormData({ ...formData, duration: Math.max(15, formData.duration - 15) })}>-</button>
              <span>{formData.duration}</span>
              <button onClick={() => setFormData({ ...formData, duration: formData.duration + 15 })}>+</button>
            </div>
          </div>
          <div className="form-field">
            <label>Type</label>
            <div className="type-buttons">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  className={`type-btn ${formData.type === t.value ? 'active' : ''}`}
                  style={{ '--type-color': t.color } as React.CSSProperties}
                  onClick={() => setFormData({ ...formData, type: t.value })}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="form-field">
            <label>Notes</label>
            <input
              type="text"
              placeholder="Trail, route, notes..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
          <button className="save-ride-btn" onClick={saveRide}>Save Ride</button>
        </motion.div>
      )}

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
    </motion.div>
  )
}
