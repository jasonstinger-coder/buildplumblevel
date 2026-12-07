export function Hero() {
  return (
    <section
      aria-labelledby="hero-brand"
      className="relative min-h-svh overflow-hidden"
    >
      {/* Full-bleed drafting atmosphere */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(120%_80%_at_70%_10%,color-mix(in_srgb,var(--color-sage)_18%,transparent),transparent_55%),radial-gradient(90%_70%_at_15%_85%,color-mix(in_srgb,var(--color-terracotta)_16%,transparent),transparent_50%),linear-gradient(160deg,#e8e2d6_0%,#f0ebe3_42%,#dfe6e1_100%)]"
      />
      <div aria-hidden="true" className="drafting-grid absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="drafting-grid-fine absolute inset-0 opacity-40 mix-blend-multiply"
      />

      {/* Diagonal construction plane */}
      <div
        aria-hidden="true"
        className="absolute -right-[18%] top-[-10%] h-[120%] w-[58%] rotate-[-8deg] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-slate)_8%,transparent),color-mix(in_srgb,var(--color-slate)_2%,transparent))]"
      />

      <div className="relative mx-auto flex min-h-svh max-w-6xl flex-col justify-center px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-24">
        <div className="max-w-3xl">
          <p className="animate-fade-rise mb-6 font-display text-[0.7rem] font-semibold tracking-[0.28em] text-slate-soft uppercase">
            San Diego County · AECO
          </p>

          <h1 id="hero-brand" className="animate-fade-rise-delay">
            <img
              src="/brand/Logo/Full-Color.svg"
              alt="Build Plumb Level"
              className="h-auto w-full max-w-[34rem] sm:max-w-[40rem]"
              width={1200}
              height={600}
            />
          </h1>

          <div
            aria-hidden="true"
            className="animate-rule-draw mt-7 h-px w-40 bg-[linear-gradient(90deg,var(--color-slate),var(--color-terracotta),var(--color-sage))]"
          />

          <p className="animate-fade-rise-late mt-7 max-w-xl font-display text-2xl leading-snug font-semibold tracking-tight text-slate-deep sm:text-3xl">
            Where Design, Engineering &amp; Construction Meet.
          </p>

          <p className="animate-fade-rise-late mt-5 max-w-xl text-base leading-relaxed text-slate-mid sm:text-lg">
            Great projects don&apos;t fail on talent—they stall in the handoff
            between design, engineering, and construction. Build Plumb Level is
            the curated San Diego directory built to bridge studios, structural
            teams, and job-site pros so projects move faster, cleaner, and on
            spec.
          </p>

          <div className="animate-fade-rise-late mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#directory"
              className="bg-slate px-5 py-3 text-sm font-semibold tracking-wide text-paper transition hover:bg-slate-deep"
            >
              Browse the directory
            </a>
            <a
              href="#claim"
              className="border border-slate/30 px-5 py-3 text-sm font-semibold tracking-wide text-slate transition hover:border-terracotta hover:text-terracotta"
            >
              Claim or apply
            </a>
          </div>
        </div>

        {/* Intentional drafting marks */}
        <aside
          aria-hidden="true"
          className="animate-mark-in pointer-events-none absolute right-6 bottom-10 hidden select-none sm:right-10 sm:bottom-14 md:block"
        >
          <div className="relative h-28 w-36 border border-slate/25 bg-paper/40 backdrop-blur-[2px]">
            <span className="absolute top-2 left-2 font-mono text-[10px] tracking-wider text-slate-soft">
              90°
            </span>
            <span className="absolute right-2 bottom-2 font-mono text-[10px] tracking-wider text-sage-deep">
              0.00′
            </span>
            <span className="absolute top-2 right-2 font-mono text-[10px] tracking-wider text-terracotta">
              619
            </span>
            <div className="absolute bottom-3 left-3 h-10 w-10 border-b border-l border-slate/50" />
            <div className="absolute bottom-[11px] left-[11px] h-1.5 w-1.5 border border-slate/60" />
          </div>
        </aside>
      </div>
    </section>
  )
}
