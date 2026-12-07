export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="/" className="font-display text-sm font-bold tracking-[0.14em] text-slate-deep uppercase">
          Build Plumb Level
        </a>
        <nav
          aria-label="Primary"
          className="flex items-center gap-5 text-sm font-medium text-slate-deep/80 sm:gap-6"
        >
          <a href="/#directory" className="transition hover:text-terracotta">
            Directory
          </a>
          <a href="/#claim" className="transition hover:text-terracotta">
            Claim / Apply
          </a>
          <a
            href="/#claim"
            className="border border-slate/25 bg-paper/70 px-3.5 py-1.5 text-slate-deep backdrop-blur-sm transition hover:border-terracotta hover:text-terracotta"
          >
            List your firm
          </a>
        </nav>
      </div>
    </header>
  )
}
