import { AnimatePresence, motion } from 'framer-motion'
import { Heart, X } from 'lucide-react'

const youPhoto = 'https://randomuser.me/api/portraits/men/32.jpg'

export default function MatchModal({ match, onClose }) {
  return <AnimatePresence>
    {match && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <motion.section role="dialog" aria-modal="true" aria-labelledby="match-title" className="match-modal" initial={{ opacity: 0, y: 28, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: 0.97 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
        <button className="modal-close" aria-label="Close" onClick={onClose}><X size={18} /></button>
        <div className="match-sparkle sparkle-one">✦</div><div className="match-sparkle sparkle-two">✧</div><div className="match-sparkle sparkle-three">✦</div>
        <div className="match-photos"><img className="match-photo match-photo-you" src={youPhoto} alt="You" /><span className="match-heart"><Heart size={20} fill="currentColor" /></span><img className="match-photo match-photo-them" src={match?.profile?.photo} alt={match?.profile?.name} /></div>
        <p className="eyebrow text-center">WELL, THIS IS NICE</p><h2 id="match-title" className="mt-2 text-center font-display text-[34px] font-extrabold tracking-[-1.5px] text-ink">It’s a match!</h2>
        <p className="mx-auto mt-2 max-w-[30ch] text-center text-sm leading-6 text-muted">You and <span className="font-bold text-ink">{match?.profile?.name}</span> like each other. Good things start here.</p>
        <button className="primary-button mt-7 w-full" onClick={onClose}>Keep discovering <span aria-hidden="true">→</span></button>
      </motion.section>
    </motion.div>}
  </AnimatePresence>
}
