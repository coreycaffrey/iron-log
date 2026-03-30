import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLiveQuery } from 'dexie-react-hooks'
import { format } from 'date-fns'
import { db } from '../db'
import { DEFAULT_PROTOCOLS, isDueToday, getTimingLabel } from '../peptides'
import type { PeptideProtocol } from '../types'

export default function PeptidePage() {
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const protocols = useLiveQuery(() => db.peptideProtocols.toArray()) ?? []
  const todayLogs = useLiveQuery(
    () => db.peptideLogs.where('date').equals(todayStr).toArray(),
    [todayStr]
  ) ?? []

  // Seed default protocols on first visit
  useEffect(() => {
    async function seed() {
      const count = await db.peptideProtocols.count()
      if (count === 0) {
        for (const p of DEFAULT_PROTOCOLS) {
          await db.peptideProtocols.add(p as PeptideProtocol)
        }
      }
    }
    seed()
  }, [])

  const activeProtocols = protocols.filter((p) => p.active)
  const logMap = new Map(todayLogs.map((l) => [l.protocolId, l]))

  // Group by timing
  const timingGroups: { timing: PeptideProtocol['timing']; label: string; protocols: PeptideProtocol[] }[] = [
    { timing: 'morning', label: 'Morning', protocols: [] },
    { timing: 'pre-ride', label: 'Pre-Ride', protocols: [] },
    { timing: 'bedtime', label: 'Bedtime', protocols: [] },
  ]
  for (const p of activeProtocols) {
    if (isDueToday(p)) {
      const group = timingGroups.find((g) => g.timing === p.timing)
      group?.protocols.push(p)
    }
  }

  async function toggleTaken(protocol: PeptideProtocol) {
    const existing = logMap.get(protocol.id!)
    if (existing) {
      await db.peptideLogs.update(existing.id!, {
        taken: !existing.taken,
        timestamp: Date.now(),
      })
    } else {
      await db.peptideLogs.add({
        protocolId: protocol.id!,
        protocolName: protocol.name,
        date: todayStr,
        taken: true,
        timestamp: Date.now(),
      })
    }
  }

  const dueCount = timingGroups.reduce((s, g) => s + g.protocols.length, 0)
  const takenCount = todayLogs.filter((l) => l.taken).length

  return (
    <motion.div className="page peptide-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="page-title">Peptides</h1>
      <p className="page-subtitle">
        {takenCount}/{dueCount} completed today
      </p>

      {/* Today's schedule */}
      {timingGroups.map((group) => {
        if (group.protocols.length === 0) return null
        return (
          <div key={group.timing} className="pep-timing-group">
            <div className="pep-timing-label">{group.label}</div>
            {group.protocols.map((protocol) => {
              const log = logMap.get(protocol.id!)
              const taken = log?.taken ?? false
              return (
                <motion.div
                  key={protocol.id}
                  className={`pep-card ${taken ? 'taken' : 'due'}`}
                  layout
                  onClick={() => setExpandedId(expandedId === protocol.id! ? null : protocol.id!)}
                >
                  <div className="pep-card-row">
                    <motion.button
                      className={`pep-check ${taken ? 'done' : ''}`}
                      whileTap={{ scale: 0.85 }}
                      onClick={(e) => { e.stopPropagation(); toggleTaken(protocol) }}
                    >
                      {taken ? (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                        </svg>
                      ) : (
                        <div className="pep-check-empty" />
                      )}
                    </motion.button>
                    <div className="pep-card-info">
                      <span className="pep-card-name">{protocol.name}</span>
                      <span className="pep-card-dosage">{protocol.dosage}</span>
                    </div>
                    {log?.timestamp && taken && (
                      <span className="pep-card-time">{format(new Date(log.timestamp), 'h:mm a')}</span>
                    )}
                  </div>
                  <AnimatePresence>
                    {expandedId === protocol.id && (
                      <motion.div
                        className="pep-card-details"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        <div className="pep-detail-row">
                          <span className="pep-detail-label">Frequency</span>
                          <span>{protocol.frequency}</span>
                        </div>
                        <div className="pep-detail-row">
                          <span className="pep-detail-label">Timing</span>
                          <span>{getTimingLabel(protocol.timing)}</span>
                        </div>
                        {protocol.notes && (
                          <div className="pep-detail-notes">{protocol.notes}</div>
                        )}
                        {protocol.cycleOn && protocol.cycleOff && (
                          <div className="pep-cycle-info">
                            <span className="pep-detail-label">Cycle</span>
                            <CycleStrip protocol={protocol} todayStr={todayStr} />
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        )
      })}

      {/* Off-day protocols */}
      {(() => {
        const offDayProtocols = activeProtocols.filter((p) => !isDueToday(p))
        if (offDayProtocols.length === 0) return null
        return (
          <div className="pep-timing-group">
            <div className="pep-timing-label pep-off">Off Today</div>
            {offDayProtocols.map((p) => (
              <div key={p.id} className="pep-card off">
                <div className="pep-card-row">
                  <div className="pep-check off-day">
                    <div className="pep-check-empty off" />
                  </div>
                  <div className="pep-card-info">
                    <span className="pep-card-name off">{p.name}</span>
                    <span className="pep-card-dosage">{p.frequency}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      })()}

      {/* All protocols */}
      <div className="pep-all-section">
        <h3 className="section-label">All Protocols</h3>
        {protocols.map((p) => (
          <div key={p.id} className="pep-protocol-row">
            <div className={`pep-protocol-dot ${p.active ? 'active' : ''}`} />
            <div className="pep-protocol-info">
              <span className="pep-protocol-name">{p.name}</span>
              <span className="pep-protocol-freq">{p.dosage}</span>
            </div>
            <span className={`pep-protocol-status ${p.active ? 'active' : ''}`}>
              {p.active ? 'Active' : 'Paused'}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

function CycleStrip({ protocol, todayStr }: { protocol: PeptideProtocol; todayStr: string }) {
  if (!protocol.cycleOn || !protocol.cycleOff || !protocol.cycleStartDate) return null

  const cycleLen = protocol.cycleOn + protocol.cycleOff
  const start = new Date(protocol.cycleStartDate)
  const today = new Date(todayStr)
  const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  const dayInCycle = ((diffDays % cycleLen) + cycleLen) % cycleLen

  return (
    <div className="pep-cycle-strip">
      {Array.from({ length: cycleLen }).map((_, i) => (
        <div
          key={i}
          className={`pep-cycle-day ${i < protocol.cycleOn! ? 'on' : 'off'} ${i === dayInCycle ? 'current' : ''}`}
        >
          {i + 1}
        </div>
      ))}
    </div>
  )
}
