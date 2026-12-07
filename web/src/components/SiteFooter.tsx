export function SiteFooter() {
  return (
    <footer className="border-t border-slate/15 bg-slate-deep text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div>
          <p className="font-display text-lg font-semibold tracking-tight">
            Build Plumb Level
          </p>
          <p className="mt-2 max-w-sm text-sm text-paper/65">
            San Diego County AECO directory — where design, engineering, and
            construction meet.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-paper/80">
          <a href="/" className="transition hover:text-terracotta-soft">
            Home
          </a>
          <a href="/#directory" className="transition hover:text-terracotta-soft">
            Directory
          </a>
          <a href="/#claim" className="transition hover:text-terracotta-soft">
            Claim / Apply
          </a>
        </nav>
      </div>
    </footer>
  )
}
