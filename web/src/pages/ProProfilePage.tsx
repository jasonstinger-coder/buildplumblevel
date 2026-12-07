import { Link } from '../lib/router'
import { PageShell } from '../components/PageShell'

/** Illustrative static profile pattern from Figma — Mesa Structural Engineering. */
export function ProProfilePage() {
  return (
    <PageShell>
      <section className="relative overflow-hidden border-b border-slate/15">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(165deg,#ebe6dc_0%,#f0ebe3_50%,#e4e9e5_100%)]" />
          <div className="drafting-grid absolute inset-0 opacity-45" />
        </div>
        <div className="relative mx-auto max-w-6xl px-5 pt-28 pb-12 sm:px-8 sm:pt-32">
          <Link
            to="/?discipline=Plumb#directory"
            className="text-sm font-medium text-slate-soft transition hover:text-terracotta"
          >
            ← Back to San Diego directory / Structural engineering
          </Link>
          <p className="mt-6 font-display text-[0.7rem] font-semibold tracking-[0.24em] text-terracotta uppercase">
            Structural engineering
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-deep sm:text-4xl">
            Mesa Structural Engineering
          </h1>
          <p className="mt-2 text-sm text-slate-mid">Encinitas · Serving all San Diego County</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="border border-terracotta/35 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-terracotta uppercase">
              AB 1332 ADU specialist
            </span>
            <span className="border border-sage/35 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-sage-deep uppercase">
              Sample profile
            </span>
          </div>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-mid">
            Residential seismic retrofits, coastal foundation design, and site-specific
            engineering for pre-approved ADU plans. Mesa Structural Engineering translates
            complex site conditions into clear, coordinated structural packages—so architects,
            builders, and homeowners can move forward together.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/handoff#checklist"
              className="bg-slate px-5 py-3 text-sm font-semibold text-paper transition hover:bg-slate-deep"
            >
              Download handoff specs
            </Link>
            <Link
              to="/apply"
              className="border border-slate/30 px-5 py-3 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
            >
              Apply to list your firm
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
            A clearer first handoff
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold text-slate-deep">
            San Diego jurisdiction experience
          </h2>
          <p className="mt-3 text-slate-mid">
            For ADU structural calcs across City DSD, County PDS, Encinitas, Carlsbad, and
            Chula Vista—especially when completing County / CV / Encinitas standard plan sets.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-deep">
            <li className="border-b border-slate/10 pb-2">Site-specific foundation packages</li>
            <li className="border-b border-slate/10 pb-2">Coastal &amp; hillside lateral design</li>
            <li className="border-b border-slate/10 pb-2">Coordination with Title 24 &amp; plot plans</li>
          </ul>
        </div>
        <aside className="border border-slate/15 bg-white/40 px-5 py-6">
          <p className="font-display text-sm font-semibold tracking-wide text-slate-deep uppercase">
            Preferred collaborators
          </p>
          <ul className="mt-4 space-y-3 text-sm text-slate-mid">
            <li>Form &amp; Field Studio — Architect</li>
            <li>Common Ground Build — GC</li>
          </ul>
          <Link
            to="/adu-guide"
            className="mt-6 inline-block text-sm font-semibold text-terracotta underline-offset-2 hover:underline"
          >
            View mutual ADU guide →
          </Link>
        </aside>
      </section>
    </PageShell>
  )
}
