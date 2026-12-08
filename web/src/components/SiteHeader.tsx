import { useState } from 'react'
import { Link } from '../lib/router'

type Props = {
  /** Solid bar for inner pages; absolute over home hero when false. */
  solid?: boolean
}

const NAV_LINKS = [
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/handoff', label: 'Handoff Tools' },
  { to: '/adu-guide', label: 'SD ADU Guide' },
  { to: '/permit-cheat-sheet', label: 'Permit Cheat Sheet' },
  { to: '/#directory', label: 'Directory' },
]

export function SiteHeader({ solid = false }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header
      className={
        solid
          ? 'print:hidden sticky top-0 z-20 border-b border-slate/10 bg-paper/90 backdrop-blur-md'
          : 'print:hidden absolute inset-x-0 top-0 z-20'
      }
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5">
        <Link
          to="/"
          className="shrink-0 font-display text-sm font-bold tracking-[0.14em] text-slate-deep uppercase"
          onClick={() => setMenuOpen(false)}
        >
          Build Plumb Level
        </Link>
        <div className="flex items-center justify-end gap-2 lg:gap-4">
          <nav
            aria-label="Primary"
            className="hidden items-center gap-x-4 text-sm font-medium text-slate-deep/80 lg:flex"
          >
            {NAV_LINKS.map((item) => (
              <Link key={item.label} to={item.to} className="transition hover:text-terracotta">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/handoff"
              className="border border-slate/25 bg-paper/70 px-3 py-1.5 text-sm font-semibold text-slate-deep backdrop-blur-sm transition hover:border-terracotta hover:text-terracotta"
            >
              Find a Team
            </Link>
            <Link
              to="/apply"
              className="bg-terracotta px-3 py-1.5 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
            >
              Add / Link Firm
            </Link>
            <button
              type="button"
              className="border border-slate/25 px-3 py-1.5 text-sm font-semibold text-slate-deep lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </div>
      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-slate/10 bg-paper/95 px-5 py-4 lg:hidden"
        >
          <ul className="flex flex-col gap-3 text-sm font-medium text-slate-deep">
            {NAV_LINKS.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className="block py-1 transition hover:text-terracotta"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  )
}
