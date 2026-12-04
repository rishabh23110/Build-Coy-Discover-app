import { NavLink } from 'react-router-dom'
import { Compass, Heart, House } from 'lucide-react'
import Brand from './Brand.jsx'

const links = [
  { to: '/home', label: 'Home', icon: House },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/matches', label: 'Matches', icon: Heart },
]

export default function Navigation() {
  return <>
    <aside className="desktop-nav">
      <Brand />
      <p className="nav-eyebrow">YOUR SPACE</p>
      <nav className="flex flex-col gap-2">
        {links.map(({ to, label, icon: Icon }) => <NavLink key={to} end to={to} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}><Icon size={19} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="nav-note"><div className="nav-note-icon"><Heart size={15} fill="currentColor" /></div><p className="font-display font-bold text-ink">Good things take two.</p><p className="mt-1 text-xs leading-5 text-muted">Your likes stay yours. A connection only appears when it’s mutual.</p></div>
      <div className="nav-profile"><img src="https://randomuser.me/api/portraits/men/32.jpg" alt="Your profile" /><div><p className="text-sm font-bold text-ink">Aarav Mehta</p><p className="text-xs text-muted">Your profile</p></div><span className="online-dot" /></div>
    </aside>
    <nav className="mobile-nav" aria-label="Main navigation">
      {links.map(({ to, label, icon: Icon }) => <NavLink key={to} end to={to} className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-active' : ''}`}><Icon size={21} strokeWidth={1.8} /><span>{label}</span></NavLink>)}
    </nav>
  </>
}
