import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { motion, useAnimationControls } from 'framer-motion'
import { MapPin } from 'lucide-react'

const ProfileCard = forwardRef(function ProfileCard({ profile, onSwipe, disabled }, ref) {
  const controls = useAnimationControls()
  const pointer = useRef(null)
  const busy = useRef(false)
  const [delta, setDelta] = useState(0)
  const [gestureBusy, setGestureBusy] = useState(false)

  useEffect(() => {
    controls.start({ opacity: 1, y: 0, scale: 1, transition: { duration: 0.28, ease: 'easeOut' } })
  }, [controls])

  async function finish(action) {
    if (busy.current || disabled) return
    busy.current = true
    setGestureBusy(true)
    const direction = action === 'like' ? 1 : -1
    try {
      await controls.start({ x: direction * 760, rotate: direction * 22, opacity: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } })
      await onSwipe(action)
    } catch {
      await controls.start({ x: 0, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 280, damping: 24 } })
    } finally {
      busy.current = false
      setGestureBusy(false)
      setDelta(0)
    }
  }

  useImperativeHandle(ref, () => ({ swipe: finish }), [disabled, onSwipe, profile.id])

  function down(event) {
    if (busy.current || disabled) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event) {
    if (!pointer.current || pointer.current.id !== event.pointerId) return
    const next = event.clientX - pointer.current.x
    setDelta(next)
    controls.set({ x: next, rotate: next * 0.035 })
  }

  function up(event) {
    if (!pointer.current || pointer.current.id !== event.pointerId) return
    const distance = event.clientX - pointer.current.x
    pointer.current = null
    if (Math.abs(distance) > 115) finish(distance > 0 ? 'like' : 'pass')
    else { setDelta(0); controls.start({ x: 0, rotate: 0, transition: { type: 'spring', stiffness: 360, damping: 28 } }) }
  }

  const overlay = delta > 24 ? 'LIKE' : delta < -24 ? 'NOPE' : ''
  const overlayColor = overlay === 'LIKE' ? 'border-emerald-300 text-emerald-300' : 'border-rose-300 text-rose-300'
  return <motion.article animate={controls} initial={{ opacity: 0, y: 18, scale: 0.97 }} onAnimationComplete={() => {}} className={`profile-card ${gestureBusy ? 'pointer-events-none' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ touchAction: 'pan-y' }} aria-label={`${profile.name}, ${profile.age}`}>
    <img className="profile-photo" src={profile.photo} alt={`${profile.name} smiling`} draggable="false" onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85' }} />
    <div className="profile-scrim" />
    {overlay && <div className={`swipe-stamp ${overlayColor}`} style={{ opacity: Math.min(Math.abs(delta) / 80, 1), transform: `rotate(${overlay === 'LIKE' ? -12 : 12}deg)` }}>{overlay}</div>}
    <div className="absolute inset-x-0 bottom-0 z-[2] p-6 pb-7 text-white sm:p-7">
      <div className="mb-2 flex items-end gap-2"><h2 className="font-display text-[34px] font-extrabold leading-none tracking-[-1.5px]">{profile.name}</h2><span className="mb-0.5 text-[25px] font-medium leading-none">{profile.age}</span></div>
      <div className="mb-3 flex items-center gap-1.5 text-sm text-white/85"><MapPin size={14} /><span>{profile.city}</span></div>
      <p className="mb-4 max-w-[34ch] text-sm leading-[1.55] text-white/90">{profile.bio}</p>
      <div className="flex flex-wrap gap-2">{profile.interests.slice(0, 4).map((interest) => <span className="interest-chip" key={interest}>{interest}</span>)}</div>
    </div>
  </motion.article>
})

export default ProfileCard
