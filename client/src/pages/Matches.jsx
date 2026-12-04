import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Sparkles } from 'lucide-react'
import { MatchesEmpty } from '../components/EmptyState.jsx'
import { getMatches } from '../services/api.js'

export default function Matches() {
  const [matches, setMatches] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { getMatches().then((data) => setMatches(data.matches)).catch((err) => { setError(err.message); setMatches([]) }) }, [])
  return <div className="page-main matches-main">
    <div className="page-heading"><p className="eyebrow">THE GOOD PART</p><h1 className="mt-1 font-display text-[32px] font-extrabold tracking-[-1.4px] text-ink">Matches</h1><p className="mt-1 text-sm text-muted">A little yes from both sides.</p></div>
    {matches === null ? <div className="matches-grid">{[0, 1, 2].map((key) => <div className="match-skeleton" key={key} />)}</div> : error ? <div className="empty-card"><h2 className="font-display font-bold text-ink">{error}</h2><button onClick={() => getMatches().then((data) => setMatches(data.matches)).catch((err) => setError(err.message))} className="primary-button mt-4">Try again</button></div> : matches.length === 0 ? <MatchesEmpty /> : <div className="matches-grid">{matches.map((match, index) => <motion.article key={match.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} className="match-card"><div className="match-card-image-wrap"><img src={match.profile.photo} alt={match.profile.name} className="match-card-image" /><span className="match-card-heart"><Sparkles size={14} fill="currentColor" /></span></div><div className="p-4"><div className="flex items-baseline gap-1.5"><h2 className="font-display text-lg font-extrabold text-ink">{match.profile.name}</h2><span className="text-sm text-muted">{match.profile.age}</span></div><p className="mt-1 flex items-center gap-1 text-xs text-muted"><MapPin size={12} />{match.profile.city}</p><p className="mt-3 line-clamp-2 text-sm leading-5 text-muted">{match.profile.bio}</p><div className="mt-3 flex flex-wrap gap-1.5">{match.profile.interests.slice(0, 3).map((interest) => <span className="match-tag" key={interest}>{interest}</span>)}</div><p className="mt-4 border-t border-[#f0edf1] pt-3 text-[11px] font-semibold tracking-wide text-violet">YOU BOTH SAID YES</p></div></motion.article>)}</div>}
  </div>
}
