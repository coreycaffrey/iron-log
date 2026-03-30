import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import BottomNav from './components/BottomNav'
import DashboardPage from './pages/DashboardPage'
import TodayPage from './pages/TodayPage'
import FoodLogPage from './pages/FoodLogPage'
import PeptidePage from './pages/PeptidePage'
import ProgressPage from './pages/ProgressPage'
import ProgramPage from './pages/ProgramPage'
import HistoryPage from './pages/HistoryPage'
import ConditioningPage from './pages/ConditioningPage'
import { ensureDefaults } from './db'

export default function App() {
  useEffect(() => {
    ensureDefaults()
  }, [])

  return (
    <BrowserRouter>
      <div className="app-shell">
        <main className="app-main">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/train" element={<TodayPage />} />
              <Route path="/eat" element={<FoodLogPage />} />
              <Route path="/peptides" element={<PeptidePage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/program" element={<ProgramPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/conditioning" element={<ConditioningPage />} />
            </Routes>
          </AnimatePresence>
        </main>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}
