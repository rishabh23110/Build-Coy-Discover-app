import { Heart, X } from 'lucide-react'
import { motion } from 'framer-motion'

export default function SwipeButtons({ onAction, disabled }) {
  return <div className="swipe-actions">
    <motion.button whileHover={{ scale: 1.06, y: -2 }} whileTap={{ scale: 0.93 }} disabled={disabled} onClick={() => onAction('pass')} className="action-button action-pass" aria-label="Pass"><X size={25} strokeWidth={2.3} /></motion.button>
    <span className="action-hint">A little yes goes a long way</span>
    <motion.button whileHover={{ scale: 1.06, y: -2 }} whileTap={{ scale: 0.93 }} disabled={disabled} onClick={() => onAction('like')} className="action-button action-like" aria-label="Like"><Heart size={23} strokeWidth={2.2} /></motion.button>
  </div>
}
