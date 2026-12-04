import { motion } from 'framer-motion'
import { Compass, Heart, Sparkles } from 'lucide-react'

export function FeedEmpty() {
  return <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="empty-card">
    <span className="empty-orbit"><Compass size={26} strokeWidth={1.6} /></span><p className="eyebrow mt-6">YOU’RE ALL CAUGHT UP</p>
    <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-.7px] text-ink">That’s everyone for now.</h2><p className="mx-auto mt-2 max-w-[31ch] text-sm leading-6 text-muted">You’ve met the whole neighborhood. Check back soon for someone new.</p>
  </motion.div>
}

export function MatchesEmpty() {
  return <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="matches-empty">
    <span className="matches-empty-icon"><Heart size={28} strokeWidth={1.6} /></span><p className="eyebrow mt-6">YOUR STORY STARTS HERE</p><h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-.7px] text-ink">No matches just yet.</h2>
    <p className="mx-auto mt-2 max-w-[34ch] text-sm leading-6 text-muted">A match happens when you both say yes. Keep being open to a little magic.</p><span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-violet"><Sparkles size={14} /> No one-sided likes, ever.</span>
  </motion.div>
}
