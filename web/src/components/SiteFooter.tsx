import { Link } from '../lib/router'

export function SiteFooter() {
  return (
    <footer className="print:hidden border-t border-slate/15 bg-slate-deep text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div>
          <p className="font-display text-lg font-semibold tracking-tight">
            Build Plumb Level
          </p>
          <p className="mt-2 max-w-sm text-sm text-paper/65">
            San Diego County AECO directory — where design, engineering, and
            construction meet.
          </p>
          <p className="mt-4 max-w-md text-xs leading-relaxed text-paper/45">
            Build Plumb Level is a directory, not an architecture, engineering, or
            contracting firm. Content is informational and is not professional advice.
            Always confirm permit requirements with your local jurisdiction.
          </p>
        </div>
        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-paper/80"
        >
          <Link to="/" className="transition hover:text-terracotta-soft">
            Home
          </Link>
          <Link to="/#directory" className="transition hover:text-terracotta-soft">
            Directory
          </Link>
          <Link to="/adu-guide" className="transition hover:text-terracotta-soft">
            SD ADU Guide
          </Link>
          <Link to="/handoff" className="transition hover:text-terracotta-soft">
            Handoff Tools
          </Link>
          <Link to="/permit-cheat-sheet" className="transition hover:text-terracotta-soft">
            Permit Cheat Sheet
          </Link>
          <Link to="/who-do-i-hire" className="transition hover:text-terracotta-soft">
            Who Do I Hire
          </Link>
          <Link to="/apply" className="transition hover:text-terracotta-soft">
            Apply to List
          </Link>
        </nav>
      </div>
    </footer>
  )
}
