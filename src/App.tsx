import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import BottomNav from './components/BottomNav'
import TodayPage from './pages/TodayPage'
import ProgramPage from './pages/ProgramPage'
import HistoryPage from './pages/HistoryPage'
import ProgressPage from './pages/ProgressPage'
import ConditioningPage from './pages/ConditioningPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <main className="app-main">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<TodayPage />} />
              <Route path="/program" element={<ProgramPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/conditioning" element={<ConditioningPage />} />
            </Routes>
          </AnimatePresence>
        </main>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}
