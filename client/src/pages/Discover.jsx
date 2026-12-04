import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { HeartHandshake, ShieldCheck } from 'lucide-react'
import ProfileCard from '../components/ProfileCard.jsx'
import SwipeButtons from '../components/SwipeButtons.jsx'
import MatchModal from '../components/MatchModal.jsx'
import { FeedEmpty } from '../components/EmptyState.jsx'
import { getFeed, sendSwipe } from '../services/api.js'

export default function Discover() {
  const [profiles, setProfiles] = useState(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [match, setMatch] = useState(null)
  const lock = useRef(false)
  const cardRef = useRef(null)

  async function load() {
    try { const data = await getFeed(); setProfiles(data.profiles); setError('') }
    catch (err) { setError(err.message); setProfiles([]) }
  }
  useEffect(() => { load() }, [])

  async function swipe(action) {
    const profile = profiles?.[0]
    if (!profile || lock.current) return
    lock.current = true
    setPending(true)
    try {
      const result = await sendSwipe(profile.id, action)
      setProfiles((current) => current.filter((item) => item.id !== profile.id))
      if (result.matched) setMatch(result.match)
      setError('')
    } catch (err) { setError(err.message); throw err }
    finally { setPending(false); lock.current = false }
  }

  function startSwipe(action) { cardRef.current?.swipe(action) }

  return <div className="page-main discover-main">
    <div className="page-heading discover-heading"><div><p className="eyebrow">YOUR NEXT GOOD THING</p><h1 className="mt-1 font-display text-[32px] font-extrabold tracking-[-1.4px] text-ink">Discover</h1><p className="mt-1 text-sm text-muted">A few good people, one at a time.</p></div><div className="quiet-count"><span className="quiet-count-dot" />{profiles ? `${profiles.length} ${profiles.length === 1 ? 'person' : 'people'} nearby` : 'Finding your people'}</div></div>
    <div className="discover-layout">
      <div className="card-column">
        {profiles === null ? <div className="profile-skeleton"><div className="skeleton-shimmer" /><div className="skeleton-lines"><i /><i /><i /></div></div> : error && profiles.length === 0 ? <div className="empty-card"><p className="eyebrow">A SMALL PAUSE</p><h2 className="mt-2 font-display text-xl font-bold text-ink">{error}</h2><button className="primary-button mt-5" onClick={load}>Try again</button></div> : profiles.length === 0 ? <FeedEmpty /> : <>
          <div className="card-stack"><div className="card-shadow card-shadow-back" /><div className="card-shadow card-shadow-front" /><ProfileCard ref={cardRef} key={profiles[0].id} profile={profiles[0]} onSwipe={swipe} disabled={pending} /></div>
          <SwipeButtons onAction={startSwipe} disabled={pending} />
          {error && <p role="alert" className="mt-3 text-center text-sm font-medium text-rose-600">{error}</p>}
          <p className="swipe-help">Drag a card, or use the buttons. Your call.</p>
        </>}
      </div>
      <motion.aside initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="discover-side">
        <div className="privacy-card"><span className="privacy-icon"><ShieldCheck size={19} /></span><p className="mt-4 font-display text-lg font-extrabold tracking-[-.5px] text-ink">Your yes is yours.</p><p className="mt-2 text-sm leading-6 text-muted">We’ll only tell you about a like when the feeling is mutual. That’s a promise.</p><div className="privacy-divider" /><div className="flex items-center gap-2 text-xs font-semibold text-violet"><HeartHandshake size={15} /> Built for two-way connections</div></div>
        <div className="side-quote"><span className="quote-mark">“</span><p>There’s no rush. The right person is worth a thoughtful yes.</p><span className="quote-byline">A Coy reminder</span></div>
      </motion.aside>
    </div>
    <MatchModal match={match} onClose={() => setMatch(null)} />
  </div>
}
