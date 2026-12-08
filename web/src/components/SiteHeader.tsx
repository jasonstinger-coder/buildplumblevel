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
        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm font-medium text-slate-deep/80 sm:gap-x-5"
        >
          <Link to="/#directory" className="transition hover:text-terracotta">
            Directory
          </Link>
          <Link to="/adu-guide" className="transition hover:text-terracotta">
            ADU Guide
          </Link>
          <Link to="/handoff" className="hidden transition hover:text-terracotta sm:inline">
            Handoff
          </Link>
          <Link
            to="/who-do-i-hire"
            className="hidden transition hover:text-terracotta md:inline"
          >
            Who Do I Hire
          </Link>
          <Link
            to="/apply"
            className="border border-slate/25 bg-paper/70 px-3.5 py-1.5 text-slate-deep backdrop-blur-sm transition hover:border-terracotta hover:text-terracotta"
          >
            Apply
          </Link>
        </nav>
      </div>
    </header>
  )
}
