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
          <Link to="/how-it-works" className="transition hover:text-terracotta-soft">
            How It Works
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
            Add / Link Firm
          </Link>
        </nav>
      </div>
      <div className="border-t border-paper/10">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-5 sm:px-8">
          <p className="font-mono text-[0.65rem] tracking-[0.18em] text-paper/45 uppercase">
            Follow
          </p>
          <ul className="flex items-center gap-3">
            <li>
              <a
                href="https://www.youtube.com/@buildplumblevel"
                target="_blank"
                rel="noreferrer"
                aria-label="Build Plumb Level on YouTube"
                className="text-paper/80 transition hover:text-terracotta-soft"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                  <path d="M23 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C19.2 5.4 12 5.4 12 5.4s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 9 1 12.2 1 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6zM9.8 15.5v-6.6l6.2 3.3-6.2 3.3z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/buildplumblevel"
                target="_blank"
                rel="noreferrer"
                aria-label="Build Plumb Level on Instagram"
                className="text-paper/80 transition hover:text-terracotta-soft"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                  <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.2A4.8 4.8 0 1 0 16.8 12 4.8 4.8 0 0 0 12 7.2zM12 9.2A2.8 2.8 0 1 1 9.2 12 2.8 2.8 0 0 1 12 9.2zm6.4-1.9a1.1 1.1 0 1 0 1.1 1.1 1.1 1.1 0 0 0-1.1-1.1z" />
                </svg>
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/company/buildplumblevel"
                target="_blank"
                rel="noreferrer"
                aria-label="Build Plumb Level on LinkedIn"
                className="text-paper/80 transition hover:text-terracotta-soft"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                  <path d="M4.7 3.3A2.2 2.2 0 1 0 4.7 7.7 2.2 2.2 0 0 0 4.7 3.3zM2.8 9h3.8v12H2.8zM9.2 9h3.6v1.6h.1c.5-1 1.8-2 3.6-2 3.9 0 4.6 2.5 4.6 5.8V21H17.4v-5.3c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V21H9.2z" />
                </svg>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
