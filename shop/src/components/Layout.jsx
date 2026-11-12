import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  ArrowUpRight, Facebook, GitCompareArrows, Instagram, LogIn, LogOut, Menu,
  MessageCircle, ShoppingBag, X, CheckCircle2, AlertCircle, House, Watch,
} from 'lucide-react'
import { SITE } from '../config/site'
import { useApp } from '../context/App'
import { buildGeneralMessage, waLink } from '../lib/whatsapp'

const desktopLinks = [
  ['/', 'Home'], ['/shop', 'Shop'], ['/#categories', 'Categories'], ['/compare', 'Compare'], ['/contact', 'Contact'],
]

export default function Layout() {
  const { count, compareIds, user, isAdmin, signIn, signOut, toasts, toast } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    if (window.location.hash) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
      if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' })
      else window.scrollTo({ top: 0, behavior: 'auto' })
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [pathname])

  const navClass = ({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`
  const generalWhatsApp = waLink(buildGeneralMessage())

  function contactOnWhatsApp() {
    if (!generalWhatsApp) return toast('WhatsApp is not configured yet. Add VITE_WHATSAPP_NUMBER before launch.', 'err')
    window.open(generalWhatsApp, '_blank', 'noopener,noreferrer')
  }

  return <div className="app-shell min-h-screen">
    <a href="#main" className="skip-link">Skip to content</a>

    <header className="site-header sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="glass-nav mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-4 rounded-2xl px-4 sm:px-7">
        <Link to="/" className="brand-lockup flex shrink-0 items-center gap-3" aria-label={`${SITE.name} home`}>
          <span className="brand-mark grid h-10 w-10 place-items-center rounded-full"><Watch size={20} strokeWidth={1.5}/></span>
          <span className="leading-none">
            <span className="block font-display text-[21px] font-semibold tracking-[.08em]">{SITE.name}</span>
            <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[.28em] text-muted sm:block">The art of time</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {desktopLinks.map(([to, label]) => to.startsWith('/#')
            ? <a key={to} href={to} className="nav-link">{label}</a>
            : <NavLink key={to} to={to} end={to === '/'} className={navClass}>{label}{label === 'Compare' && compareIds.length > 0 ? <span className="nav-count">{compareIds.length}</span> : null}</NavLink>)}
          {isAdmin && <NavLink to="/admin" className={navClass}>Admin</NavLink>}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={contactOnWhatsApp} className="hidden items-center gap-2 rounded-full border border-brand/20 px-4 py-2 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white xl:inline-flex">
            <MessageCircle size={15}/> Let's talk
          </button>
          {user
            ? <button type="button" onClick={signOut} className="hidden rounded-full p-2 text-muted transition hover:bg-white/70 hover:text-ink md:inline-flex" title={`Sign out ${user.email}`} aria-label="Sign out"><LogOut size={18}/></button>
            : <button type="button" onClick={signIn} className="hidden rounded-full p-2 text-muted transition hover:bg-white/70 hover:text-ink md:inline-flex" title="Admin sign in" aria-label="Admin sign in"><LogIn size={18}/></button>}
          <Link to="/cart" className="header-cart relative grid h-10 w-10 place-items-center rounded-full" aria-label={`Shopping bag, ${count} items`}>
            <ShoppingBag size={19}/>{count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-white/70 lg:hidden" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
      </div>

      {menuOpen && <div className="mobile-menu glass-nav mx-auto mt-2 max-w-[1440px] rounded-2xl p-3 lg:hidden">
        <nav className="grid gap-1" aria-label="Mobile navigation">
          {desktopLinks.filter(([to]) => !to.startsWith('/#')).map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={navClass}>{label}{label === 'Compare' && compareIds.length > 0 ? <span className="nav-count">{compareIds.length}</span> : null}</NavLink>)}
          <a href="/#categories" className="nav-link">Categories</a>
          {isAdmin && <NavLink to="/admin" className={navClass}>Admin dashboard</NavLink>}
          {user ? <button type="button" onClick={signOut} className="nav-link text-left">Sign out</button> : <button type="button" onClick={signIn} className="nav-link text-left">Admin sign in with Google</button>}
        </nav>
      </div>}
    </header>


    <main id="main" className="min-h-[60vh] pb-24 lg:pb-0"><Outlet/></main>

    <footer className="site-footer mt-20">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-10 lg:py-20">
        <div className="lg:col-span-2">
          <Link to="/" className="inline-flex items-center gap-3 text-white">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-white/25"><Watch size={21}/></span>
            <span className="font-display text-2xl tracking-[.1em]">{SITE.name}</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">{SITE.description}</p>
          <p className="eyebrow mt-7 text-white/40">A better way to find your timepiece.</p>
          <div className="mt-6 flex gap-3">
            {SITE.social.instagram && <a href={SITE.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="footer-social"><Instagram size={17}/></a>}
            {SITE.social.facebook && <a href={SITE.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="footer-social"><Facebook size={17}/></a>}
            {generalWhatsApp && <a href={generalWhatsApp} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="footer-social"><MessageCircle size={17}/></a>}
          </div>
        </div>
        <div>
          <p className="footer-heading">Explore</p>
          <div className="mt-5 flex flex-col gap-3 text-sm text-white/65">
            <Link to="/shop" className="footer-link">All watches</Link>
            <Link to="/compare" className="footer-link">Compare watches</Link>
            <Link to="/about" className="footer-link">Our story</Link>
            <Link to="/contact" className="footer-link">Contact</Link>
          </div>
        </div>
        <div>
          <p className="footer-heading">Get in touch</p>
          <div className="mt-5 space-y-3 text-sm text-white/65">
            {SITE.address && <p>{SITE.address}</p>}
            {SITE.phoneDisplay && <p>{SITE.phoneDisplay}</p>}
            {SITE.email && <a className="footer-link block" href={`mailto:${SITE.email}`}>{SITE.email}</a>}
            {!SITE.address && !SITE.phoneDisplay && !SITE.email && <p>Shop contact details will appear here once configured.</p>}
            <button type="button" onClick={contactOnWhatsApp} className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-accent">Chat on WhatsApp <ArrowUpRight size={15}/></button>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 px-5 py-5 text-[11px] text-white/40 sm:flex-row lg:px-10">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <div className="flex gap-5"><Link to="/privacy" className="footer-link">Privacy</Link><Link to="/terms" className="footer-link">Terms</Link></div>
        </div>
      </div>
    </footer>

    <nav className="mobile-bottom-nav fixed inset-x-3 bottom-3 z-40 mx-auto grid max-w-md grid-cols-4 rounded-2xl px-2 py-2 lg:hidden" aria-label="Mobile quick navigation">
      {[
        { to: '/', label: 'Home', icon: House },
        { to: '/shop', label: 'Shop', icon: Watch },
        { to: '/compare', label: 'Compare', icon: GitCompareArrows, count: compareIds.length },
        { to: '/cart', label: 'Bag', icon: ShoppingBag, count },
      ].map(({ to, label, icon: Icon, count: badgeCount }) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `mobile-bottom-link ${isActive ? 'mobile-bottom-link-active' : ''}`}>
        <span className="relative"><Icon size={19}/>{badgeCount > 0 && <span className="mobile-nav-count">{badgeCount}</span>}</span>
        <span>{label}</span>
      </NavLink>)}
    </nav>

    <div className="toast-stack fixed right-3 top-24 z-[70] flex w-[min(360px,calc(100vw-24px))] flex-col gap-2" role="status" aria-live="polite">
      {toasts.map((toastItem) => <div key={toastItem.id} className={`toast-item ${toastItem.type === 'err' ? 'toast-error' : 'toast-success'}`}>
        {toastItem.type === 'err' ? <AlertCircle size={17}/> : <CheckCircle2 size={17}/>}<span>{toastItem.message}</span>
      </div>)}
    </div>
  </div>
}
