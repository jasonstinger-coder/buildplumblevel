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
        eyebrow="San Diego County · Pre-design reference"
        title="San Diego ADU & AB 1332 Guide"
        lede="A practical check before design starts: City of San Diego DSD versus County PDS, what an AB 1332 pre-approved plan actually covers, and when Coastal Overlay or a WUI fire zone changes the team you need."
        actions={
          <>
            <Link
              to="/?discipline=Build&q=ADU#directory"
              className="bg-slate px-5 py-3 text-sm font-semibold tracking-wide text-paper transition hover:bg-slate-deep"
            >
              ADU architects
            </Link>
            <Link
              to="/?discipline=Plumb&q=Structural#directory"
              className="border border-slate/30 px-5 py-3 text-sm font-semibold tracking-wide text-slate transition hover:border-terracotta hover:text-terracotta"
            >
              Structural engineers
            </Link>
            <Link
              to="/handoff"
              className="border border-slate/30 px-5 py-3 text-sm font-semibold tracking-wide text-slate transition hover:border-terracotta hover:text-terracotta"
            >
              Open handoff tools
            </Link>
          </>
        }
      />

      <section className="relative overflow-hidden border-b border-slate/15">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="drafting-grid absolute inset-0 opacity-35" />
        </div>
        <div className="relative mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
          <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
            01 / Pick the counter first
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold text-slate-deep sm:text-3xl">
            City DSD and County PDS are not the same ADU path
          </h2>
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <article className="border border-slate/15 bg-white/70 px-5 py-6">
              <p className="font-mono text-[0.65rem] tracking-[0.18em] text-terracotta uppercase">
                City of San Diego DSD
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-deep">
                Inside city limits
              </h3>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-mid">
                <li>Development Services is the building counter, including ADU and junior ADU pathways.</li>
                <li>AB 1332 pre-approved plans can shorten review for a qualifying detached ADU. They do not replace a site plan.</li>
                <li>Coastal Overlay inside the city still needs the local coastal program checked before the set is locked.</li>
                <li>Sewer is typical. Septic is the exception, not the starting assumption.</li>
              </ul>
            </article>
            <article className="border border-slate/15 bg-white/70 px-5 py-6">
              <p className="font-mono text-[0.65rem] tracking-[0.18em] text-sage-deep uppercase">
                County of San Diego PDS
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-deep">
                Unincorporated county
              </h3>
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-mid">
                <li>Planning &amp; Development Services reviews the building package. County standard ADU layouts are a head start.</li>
                <li>No sewer usually means County DEHQ OWTS — percolation and septic clearance before the foundation design.</li>
                <li>East county and mountain parcels more often sit in a WUI fire zone. Fuel modification belongs in the first site note.</li>
                <li>Grading, access, and well or water service can gate the ADU even when the floor plan is pre-approved.</li>
              </ul>
            </article>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <article className="border border-terracotta/30 bg-terracotta/8 px-5 py-6">
              <h3 className="font-display text-lg font-semibold text-slate-deep">
                Coastal Overlay trigger
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-mid">
                If the parcel is in the Coastal Zone, a coastal development permit or a
                documented exemption can sit in front of the building permit. La Jolla,
                Solana Beach, Encinitas, Carlsbad, Del Mar, and parts of the city shoreline
                are the usual screens. Confirm the map before you promise a standard-plan schedule.
              </p>
            </article>
            <article className="border border-sage/40 bg-sage/10 px-5 py-6">
              <h3 className="font-display text-lg font-semibold text-slate-deep">
                WUI fire zone trigger
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-mid">
                A wildland-urban interface or high fire hazard severity zone adds ignition-resistant
                construction, defensible space, and often a fire-district review. Descanso, Ramona,
                Alpine, Julian, and other rural county sites should be screened before the
                architectural background is treated as final.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
          02 / AB 1332 pre-approved plans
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
            03 / Know your permit counter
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
          <div className="mt-8">
            <p className="font-mono text-[0.65rem] tracking-[0.18em] text-paper/50 uppercase">
              Official sources
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {[
                ['SD DSD', 'https://www.sandiego.gov/development-services'],
                ['County PDS', 'https://www.sandiegocounty.gov/content/sdc/pds.html'],
                ['Encinitas', 'https://www.encinitasca.gov/government/departments/development-services'],
                ['Carlsbad', 'https://www.carlsbadca.gov/departments/community-development'],
                ['Chula Vista', 'https://www.chulavistaca.gov/departments/development-services'],
                ['CA HCD', 'https://www.hcd.ca.gov/policy-and-research/accessory-dwelling-units'],
              ].map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block border border-paper/25 px-3 py-1.5 text-xs font-semibold tracking-wide text-paper/80 transition hover:border-terracotta-soft hover:text-terracotta-soft"
                  >
                    {label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
          04 / From standard plan to your site
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-2xl font-bold text-slate-deep sm:text-3xl">
          Have a pre-approved plan set? Match it with the ADU team.
        </h2>
        <p className="mt-3 max-w-xl text-slate-mid">
          Start with architects who take ADU work, then a structural engineer for the
          site-specific calcs. The handoff packet is where those two sit beside civil, OWTS,
          and the builder.
        </p>
        <div className="mt-8">
          <Link
            to="/?q=ADU#directory"
            className="inline-block bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
          >
            Find Your Engineer &amp; Builder →
          </Link>
        </div>
        <p className="mt-8 text-xs text-slate-soft">
          General guidance only. Confirm current requirements with your jurisdiction.
        </p>
      </section>
    </PageShell>
  )
}
