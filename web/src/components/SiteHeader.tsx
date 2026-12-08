import { Link } from '../lib/router'

type Props = {
  /** Solid bar for inner pages; absolute over home hero when false. */
  solid?: boolean
}

export function SiteHeader({ solid = false }: Props) {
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
        >
          Build Plumb Level
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
          <nav
            aria-label="Primary"
            className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 text-sm font-medium text-slate-deep/80 sm:gap-x-4"
          >
            <Link to="/#directory" className="transition hover:text-terracotta">
              Directory
            </Link>
            <Link to="/how-it-works" className="transition hover:text-terracotta">
              How It Works
            </Link>
            <Link to="/adu-guide" className="transition hover:text-terracotta">
              SD ADU Guide
            </Link>
            <Link to="/handoff" className="transition hover:text-terracotta">
              Handoff Tools
            </Link>
            <Link to="/permit-cheat-sheet" className="transition hover:text-terracotta">
              Permit Cheat Sheet
            </Link>
          </nav>
          <div className="flex flex-wrap items-center gap-2">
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
              Apply to List
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
