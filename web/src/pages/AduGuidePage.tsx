import { Link } from '../lib/router'
import { PageShell } from '../components/PageShell'
import { UtilityHero } from '../components/UtilityHero'

const included = [
  'Architectural floor plans',
  'Elevations',
  'Roof framing layout',
  'Pre-reviewed building code sheets',
]

const stillRequired = [
  'Scaled site / plot plan',
  'Soils / geotech report (if sloped or coastal)',
  'Site-specific structural foundation calcs (CA PE)',
  'Title 24 energy report',
  'Utility / sewer lateral tie-ins',
]

type MatrixRow = {
  jurisdiction: string
  agency: string
  plans: string
  streamline: string
  overlays: string
  planCheck: string
}

const matrix: MatrixRow[] = [
  {
    jurisdiction: 'City of San Diego DSD',
    agency: 'City limits',
    plans: 'Accepted sets — County / CV / Encinitas',
    streamline: '30-day path* for qualifying detached ADUs',
    overlays: 'Check coastal & fire overlays',
    planCheck: '30 days* · published preapproved review',
  },
  {
    jurisdiction: 'County of San Diego PDS',
    agency: 'Unincorporated county',
    plans: 'County standard — 6 standard ADU layouts',
    streamline: 'Qualifying detached ADUs',
    overlays: 'Fire zone & site constraints',
    planCheck: 'Confirm with PDS',
  },
  {
    jurisdiction: 'Encinitas',
    agency: 'Development Services',
    plans: 'PRADU program — city & private-party plans',
    streamline: 'Qualifying detached ADUs',
    overlays: 'Site-specific plans still required',
    planCheck: 'Confirm with City',
  },
  {
    jurisdiction: 'Carlsbad',
    agency: 'Community Development',
    plans: 'Permit-ready — 4 city layouts posted',
    streamline: 'Qualifying detached ADUs',
    overlays: 'Coastal permit if in zone; screen fire areas',
    planCheck: 'Confirm with City',
  },
  {
    jurisdiction: 'Chula Vista',
    agency: 'Development Services',
    plans: 'City standard — approved standard plan sets',
    streamline: 'Qualifying detached ADUs',
    overlays: 'Check fire & site overlays',
    planCheck: '14 business days†',
  },
]

export function AduGuidePage() {
  return (
    <PageShell>
      <UtilityHero
        eyebrow="San Diego County · Municipal & AB 1332 resource"
        title={
          <>
            The San Diego Pre-Approved
            <br className="hidden sm:block" /> ADU Reality Check.
          </>
        }
        lede="Free County of San Diego, Chula Vista, and Encinitas standard plans give you a head start—not a permit-ready set. Here is what is included vs. what local pros still have to engineer."
        actions={
          <>
            <a
              href="#permit-matrix"
              className="bg-slate px-5 py-3 text-sm font-semibold tracking-wide text-paper transition hover:bg-slate-deep"
            >
              View permit matrix
            </a>
            <Link
              to="/?discipline=Plumb&q=ADU#directory"
              className="border border-slate/30 px-5 py-3 text-sm font-semibold tracking-wide text-slate transition hover:border-terracotta hover:text-terracotta"
            >
              Find Your Engineer &amp; Builder
            </Link>
          </>
        }
      />

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
          01 / Start with the right scope
        </p>
        <h2 className="mt-3 font-display text-2xl font-bold text-slate-deep sm:text-3xl">
          Standard plan ≠ site approval
        </h2>
        <p className="mt-3 max-w-2xl text-slate-mid">
          A reusable design baseline. Confirm the contents and code-cycle validity of your
          selected plan. AB 1332 does not remove site-specific review—availability and
          acceptance vary by jurisdiction.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="border border-sage/35 bg-sage/8 px-5 py-6 sm:px-6">
            <p className="font-display text-xs font-semibold tracking-[0.18em] text-sage-deep uppercase">
              ✓ Included in free standard plans
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-deep">
              {included.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-sage-deep">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-terracotta/35 bg-terracotta/8 px-5 py-6 sm:px-6">
            <p className="font-display text-xs font-semibold tracking-[0.18em] text-terracotta uppercase">
              ⚠ Site-specific scope still required
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-deep">
              {stillRequired.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-terracotta">+</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-5 max-w-3xl text-sm text-slate-soft">
          Scope varies by plan program and site. A standard structural sheet is not a
          substitute for a licensed professional’s site-specific review.
        </p>
      </section>

      <section
        id="permit-matrix"
        className="border-y border-slate/15 bg-slate-deep text-paper"
      >
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
          <p className="font-mono text-[0.7rem] tracking-[0.22em] text-paper/55 uppercase">
            02 / Know your permit counter
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
            San Diego jurisdiction permit matrix
          </h2>
          <p className="mt-3 max-w-2xl text-paper/70">
            Five jurisdictions. Site review still applies. Start with the right agency,
            then confirm your plan, parcel, and current code cycle.
          </p>

          <div className="mt-8 overflow-x-auto">
            <table className="min-w-[52rem] w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-paper/20 text-[0.7rem] tracking-wider text-paper/55 uppercase">
                  <th className="py-3 pr-4 font-semibold">Jurisdiction</th>
                  <th className="py-3 pr-4 font-semibold">Pre-approved plans?</th>
                  <th className="py-3 pr-4 font-semibold">AB 1332 Streamline</th>
                  <th className="py-3 pr-4 font-semibold">Coastal / WUI</th>
                  <th className="py-3 font-semibold">Est. plan check</th>
                </tr>
              </thead>
              <tbody>
                {matrix.map((row) => (
                  <tr key={row.jurisdiction} className="border-b border-paper/10 align-top">
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-paper">{row.jurisdiction}</p>
                      <p className="mt-1 text-xs text-paper/55">{row.agency}</p>
                    </td>
                    <td className="py-4 pr-4 text-paper/80">{row.plans}</td>
                    <td className="py-4 pr-4 text-sage-soft">{row.streamline}</td>
                    <td className="py-4 pr-4 text-paper/70">{row.overlays}</td>
                    <td className="py-4 text-paper/80">{row.planCheck}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-6 max-w-3xl text-xs leading-relaxed text-paper/50">
            * AB 1332: qualifying detached ADUs using eligible current-code plans have a
            30-day approve/deny period from a complete application. This is not a
            permit-issuance guarantee. † Chula Vista publishes a 14-business-day review for
            city-standard plans. Overlay entries are screening prompts, not parcel
            determinations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
          03 / From standard plan to your site
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-2xl font-bold text-slate-deep sm:text-3xl">
          Have a pre-approved plan set? Match with an ADU completion team.
        </h2>
        <p className="mt-3 max-w-xl text-slate-mid">
          Bring your plans. Find the local expertise to complete the site-specific package—
          structural (Plumb) and builders (Level) who already work these counters.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/?discipline=Plumb&q=ADU#directory"
            className="bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
          >
            Find Your Engineer &amp; Builder →
          </Link>
          <Link
            to="/handoff"
            className="border border-slate/25 px-5 py-3 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
          >
            Handoff tools
          </Link>
        </div>
        <p className="mt-8 text-xs text-slate-soft">
          General guidance only. Confirm current requirements with your jurisdiction.
        </p>
      </section>
    </PageShell>
  )
}
