import { Link } from '../lib/router'
import { PageShell } from '../components/PageShell'
import { UtilityHero } from '../components/UtilityHero'

const stages = [
  {
    step: '01',
    title: 'Feasibility & constraints',
    body: 'Confirm lot coverage, setbacks, coastal/WUI overlays, septic vs sewer, and whether a pre-approved ADU plan is even a fit for your parcel.',
    hire: 'Start with research + a designer or ADU consultant who knows your city counter.',
    to: '/adu-guide',
    cta: 'Read the ADU reality check',
  },
  {
    step: '02',
    title: 'Architect / residential designer',
    body: 'Lock the program: floor plans, elevations, and site layout. If you are using a standard plan, this is where site adaptation begins.',
    hire: 'Build discipline — architects & designers.',
    to: '/?discipline=Build#directory',
    cta: 'Browse designers',
  },
  {
    step: '03',
    title: 'Structural & Title 24 engineer',
    body: 'Site-specific foundations, lateral design, and energy documentation. Required even when the architecture came from a free standard plan.',
    hire: 'Plumb discipline — structural / civil / MEP.',
    to: '/?discipline=Plumb&q=ADU#directory',
    cta: 'Browse engineers',
  },
  {
    step: '04',
    title: 'Permitting package',
    body: 'Assemble plot plan, soils (if needed), structural calcs, Title 24, and agency forms. Know whether you are at City DSD, County PDS, or a coastal city.',
    hire: 'Often coordinated by the designer or a permit runner; use the jurisdiction matrix.',
    to: '/adu-guide#permit-matrix',
    cta: 'Open permit matrix',
  },
  {
    step: '05',
    title: 'GC bidding & build',
    body: 'Bid a complete, coordinated set—not a partial standard plan. Prefer builders who already hand off cleanly with your engineer.',
    hire: 'Level discipline — general contractors & design-build.',
    to: '/?discipline=Level#directory',
    cta: 'Browse builders',
  },
]

export function WhoDoIHirePage() {
  return (
    <PageShell>
      <UtilityHero
        eyebrow="Homeowner roadmap · San Diego"
        title="Who do I hire first?"
        lede="A clear order of operations for ADUs, garage conversions, and major structural remodels—so you don’t pay twice for the same mistakes."
        actions={
          <>
            <Link
              to="/#directory"
              className="bg-slate px-5 py-3 text-sm font-semibold text-paper transition hover:bg-slate-deep"
            >
              Open the directory
            </Link>
            <Link
              to="/handoff"
              className="border border-slate/30 px-5 py-3 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
            >
              Handoff tools
            </Link>
          </>
        }
      />

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <ol className="space-y-6">
          {stages.map((stage) => (
            <li
              key={stage.step}
              className="grid gap-4 border border-slate/15 bg-white/35 px-5 py-6 sm:grid-cols-[5rem_1fr_auto] sm:items-start sm:px-6"
            >
              <p className="font-mono text-sm tracking-wider text-terracotta">{stage.step}</p>
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-deep">
                  {stage.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-mid">{stage.body}</p>
                <p className="mt-3 text-sm font-medium text-slate-deep">{stage.hire}</p>
              </div>
              <Link
                to={stage.to}
                className="self-start border border-slate/25 px-3.5 py-2 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
              >
                {stage.cta}
              </Link>
            </li>
          ))}
        </ol>

        <div className="mt-12 border border-sage/30 bg-sage/10 px-5 py-6 sm:px-6">
          <h3 className="font-display text-lg font-semibold text-sage-deep">
            Already have a pre-approved plan?
          </h3>
          <p className="mt-2 max-w-2xl text-sm text-slate-mid">
            Jump to engineers and builders who complete site packages—then use the handoff
            checklist before the first calc kickoff.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/?discipline=Plumb&q=ADU#directory"
              className="bg-terracotta px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
            >
              Find Your Engineer &amp; Builder
            </Link>
            <Link
              to="/handoff#checklist"
              className="border border-slate/25 px-4 py-2.5 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
            >
              Engineering checklist
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  )
}
