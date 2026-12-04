import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navigation from './components/Navigation.jsx'
import Home from './pages/Home.jsx'
import Discover from './pages/Discover.jsx'
import Matches from './pages/Matches.jsx'

function RoutedPage() {
  const location = useLocation()
  return <AnimatePresence mode="wait"><motion.div key={location.pathname} className="route-frame" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.18 }}><Routes location={location}><Route path="/" element={<Navigate to="/discover" replace />} /><Route path="/home" element={<Home />} /><Route path="/discover" element={<Discover />} /><Route path="/matches" element={<Matches />} /><Route path="*" element={<Navigate to="/discover" replace />} /></Routes></motion.div></AnimatePresence>
}

export default function App() {
  return <div className="app-shell"><Navigation /><main className="app-content"><RoutedPage /></main></div>
}
