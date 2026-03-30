import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLiveQuery } from 'dexie-react-hooks'
import { format, addDays, subDays } from 'date-fns'
import { db } from '../db'
import { estimateFood } from '../ai-food'
import type { FoodEstimate } from '../ai-food'
import type { FoodEntry } from '../types'

export default function FoodLogPage() {
  const [currentDate, setCurrentDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [estimate, setEstimate] = useState<FoodEstimate & { description: string } | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)

  const entries = useLiveQuery(
    () => db.foodEntries.where('date').equals(currentDate).sortBy('timestamp'),
    [currentDate]
  ) ?? []

  const settings = useLiveQuery(() => db.settings.toArray())
  const s = settings?.[0]
  const calTarget = s?.calorieTarget ?? 2500
  const pTarget = s?.proteinTarget ?? 180
  const cTarget = s?.carbTarget ?? 250
  const fTarget = s?.fatTarget ?? 80

  const totalCal = entries.reduce((s, e) => s + e.calories, 0)
  const totalP = entries.reduce((s, e) => s + e.protein, 0)
  const totalC = entries.reduce((s, e) => s + e.carbs, 0)
  const totalF = entries.reduce((s, e) => s + e.fat, 0)

  async function handleEstimate() {
    if (!input.trim()) return
    setLoading(true)
    try {
      const result = await estimateFood(input.trim())
      setEstimate({ ...result, description: input.trim() })
    } finally {
      setLoading(false)
    }
  }

  async function confirmEstimate() {
    if (!estimate) return
    const entry: FoodEntry = {
      date: currentDate,
      description: estimate.description,
      calories: estimate.calories,
      protein: estimate.protein,
      carbs: estimate.carbs,
      fat: estimate.fat,
      items: estimate.items,
      timestamp: Date.now(),
    }
    await db.foodEntries.add(entry)
    setEstimate(null)
    setInput('')
  }

  async function deleteEntry(id: number) {
    await db.foodEntries.delete(id)
    setEditingId(null)
  }

  function prevDay() {
    setCurrentDate(format(subDays(new Date(currentDate + 'T12:00:00'), 1), 'yyyy-MM-dd'))
  }

  function nextDay() {
    setCurrentDate(format(addDays(new Date(currentDate + 'T12:00:00'), 1), 'yyyy-MM-dd'))
  }

  const isToday = currentDate === format(new Date(), 'yyyy-MM-dd')

  return (
    <motion.div className="page food-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="page-title">Eat</h1>

      {/* Date nav */}
      <div className="food-date-nav">
        <button className="cal-nav-btn" onClick={prevDay}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
          </svg>
        </button>
        <span className="food-date-label">
          {isToday ? 'Today' : format(new Date(currentDate + 'T12:00:00'), 'EEE, MMM d')}
        </span>
        <button className="cal-nav-btn" onClick={nextDay}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
          </svg>
        </button>
      </div>

      {/* Macro summary */}
      <div className="food-summary">
        <div className="food-cal-ring">
          <svg viewBox="0 0 80 80" className="stat-ring">
            <circle cx="40" cy="40" r="34" fill="none" stroke="var(--surface-2)" strokeWidth="5" />
            <circle
              cx="40" cy="40" r="34" fill="none"
              stroke="var(--accent)" strokeWidth="5" strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 34}`}
              strokeDashoffset={`${2 * Math.PI * 34 * (1 - Math.min(1, totalCal / calTarget))}`}
              transform="rotate(-90 40 40)"
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
          <div className="food-cal-center">
            <span className="food-cal-num">{totalCal}</span>
            <span className="food-cal-label">/ {calTarget}</span>
          </div>
        </div>
        <div className="food-macros">
          <div className="food-macro-item">
            <div className="food-macro-bar-bg">
              <div className="food-macro-bar protein" style={{ width: `${Math.min(100, (totalP / pTarget) * 100)}%` }} />
            </div>
            <span className="food-macro-text">Protein <b>{totalP}g</b> / {pTarget}g</span>
          </div>
          <div className="food-macro-item">
            <div className="food-macro-bar-bg">
              <div className="food-macro-bar carbs" style={{ width: `${Math.min(100, (totalC / cTarget) * 100)}%` }} />
            </div>
            <span className="food-macro-text">Carbs <b>{totalC}g</b> / {cTarget}g</span>
          </div>
          <div className="food-macro-item">
            <div className="food-macro-bar-bg">
              <div className="food-macro-bar fat" style={{ width: `${Math.min(100, (totalF / fTarget) * 100)}%` }} />
            </div>
            <span className="food-macro-text">Fat <b>{totalF}g</b> / {fTarget}g</span>
          </div>
        </div>
      </div>

      {/* AI input */}
      <div className="food-input-area">
        <div className="food-input-row">
          <input
            type="text"
            className="food-input"
            placeholder="2 eggs, toast with butter, coffee..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleEstimate()}
          />
          <motion.button
            className="food-submit-btn"
            whileTap={{ scale: 0.95 }}
            onClick={handleEstimate}
            disabled={loading || !input.trim()}
          >
            {loading ? (
              <div className="food-spinner" />
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            )}
          </motion.button>
        </div>
      </div>

      {/* Estimate preview */}
      <AnimatePresence>
        {estimate && (
          <motion.div
            className="food-estimate"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="food-estimate-header">
              <span className="food-estimate-desc">{estimate.description}</span>
              <button className="food-estimate-close" onClick={() => setEstimate(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                </svg>
              </button>
            </div>
            <div className="food-estimate-macros">
              <div className="food-est-macro"><span className="food-est-num">{estimate.calories}</span> cal</div>
              <div className="food-est-macro"><span className="food-est-num">{estimate.protein}g</span> protein</div>
              <div className="food-est-macro"><span className="food-est-num">{estimate.carbs}g</span> carbs</div>
              <div className="food-est-macro"><span className="food-est-num">{estimate.fat}g</span> fat</div>
            </div>
            {estimate.items.length > 1 && (
              <div className="food-estimate-items">
                {estimate.items.map((item, i) => (
                  <div key={i} className="food-est-item">
                    <span>{item.name}</span>
                    <span className="food-est-item-cal">{item.calories} cal</span>
                  </div>
                ))}
              </div>
            )}
            <motion.button
              className="food-confirm-btn"
              whileTap={{ scale: 0.97 }}
              onClick={confirmEstimate}
            >
              Confirm & Log
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timeline */}
      <div className="food-timeline">
        <h3 className="section-label">Food Log</h3>
        {entries.length === 0 && (
          <div className="empty-state">No meals logged {isToday ? 'today' : 'this day'}</div>
        )}
        {entries.map((entry) => (
          <motion.div
            key={entry.id}
            className="food-entry"
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setEditingId(editingId === entry.id! ? null : entry.id!)}
          >
            <div className="food-entry-top">
              <div className="food-entry-info">
                <span className="food-entry-time">{format(new Date(entry.timestamp), 'h:mm a')}</span>
                <span className="food-entry-desc">{entry.description}</span>
              </div>
              <span className="food-entry-cal">{entry.calories} cal</span>
            </div>
            <div className="food-entry-macros">
              <span>P: {entry.protein}g</span>
              <span>C: {entry.carbs}g</span>
              <span>F: {entry.fat}g</span>
            </div>
            <AnimatePresence>
              {editingId === entry.id && (
                <motion.button
                  className="food-delete-btn"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onClick={(e) => { e.stopPropagation(); deleteEntry(entry.id!) }}
                >
                  Delete
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
