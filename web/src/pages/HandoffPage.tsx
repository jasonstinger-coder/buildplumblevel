import { Link } from '../lib/router'
import { PageShell } from '../components/PageShell'
import { UtilityHero } from '../components/UtilityHero'

const resources = [
  {
    kicker: 'Coordination',
    title: 'Pre-Design → Engineering Handoff Checklist',
    body: 'Align scope, surveys, and deliverables before the first exchange—soils, survey, load paths, and what the PE needs to stamp.',
    badge: 'Checklist',
    href: '#checklist',
  },
  {
    kicker: 'Local know-how',
    title: 'San Diego Jurisdiction Permit Cheat Sheet',
    body: 'City DSD vs. County PDS: know your counter before you submit. Deep-links into the ADU guide matrix.',
    badge: 'DSD / County PDS',
    href: '/adu-guide#permit-matrix',
  },
  {
    kicker: 'Field communication',
    title: '1-Page Standardized Field RFI Template',
    body: 'Ask the right question. Capture a clear, actionable response for smaller GCs and subs.',
    badge: 'Editable template',
    href: '#rfi',
  },
  {
    kicker: 'Project planning',
    title: 'Homeowner “Who Do I Hire First?” Roadmap',
    body: 'A simple sequence from the first idea to the right project team.',
    badge: 'Step-by-step',
    href: '/who-do-i-hire',
  },
]

const checklistItems = [
  'Current topographic survey (boundary + easements called out)',
  'Soils / geotech report when slope, coastal, or poor soils are likely',
  'Architectural floor plans, elevations, and roof layout (PDF + CAD if available)',
  'Proposed foundation type and known site constraints (WUI, coastal, hillside)',
  'Title 24 / energy intent and any HOA or coastal design rules',
  'Preferred collaborator list (architect ↔ engineer ↔ GC) and submittal target agency',
]

const rfiFields = [
  'Project / address / jurisdiction',
  'Drawing reference (sheet, detail, revision)',
  'Question — one issue per RFI',
  'Proposed solution (optional)',
  'Needed-by date & cost/schedule impact flag',
  'Response + initials / PE stamp note',
]

export function HandoffPage() {
  return (
    <PageShell>
      <UtilityHero
        eyebrow="Project tools · Build Plumb Level"
        title="A smoother handoff starts here."
        lede="Less back-and-forth. More building. Checklists and templates that keep San Diego design, engineering, and construction speaking the same language."
        actions={
          <>
            <Link
              to="/adu-guide"
              className="bg-slate px-5 py-3 text-sm font-semibold text-paper transition hover:bg-slate-deep"
            >
              SD ADU Guide
            </Link>
            <Link
              to="/who-do-i-hire"
              className="border border-slate/30 px-5 py-3 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
            >
              Who do I hire?
            </Link>
          </>
        }
      />

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-5 sm:grid-cols-2">
          {resources.map((item) =>
            item.href.startsWith('/') ? (
              <Link
                key={item.title}
                to={item.href}
                className="group border border-slate/15 bg-white/40 px-5 py-6 transition hover:border-terracotta/40"
              >
                <p className="font-mono text-[0.65rem] tracking-[0.2em] text-slate-soft uppercase">
                  {item.kicker}
                </p>
                <h2 className="mt-3 font-display text-xl font-semibold text-slate-deep group-hover:text-terracotta">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-mid">{item.body}</p>
                <p className="mt-4 inline-block border border-slate/20 px-2 py-1 text-[0.65rem] font-semibold tracking-wide text-slate-soft uppercase">
                  {item.badge}
                </p>
              </Link>
            ) : (
              <a
                key={item.title}
                href={item.href}
                className="group border border-slate/15 bg-white/40 px-5 py-6 transition hover:border-terracotta/40"
              >
                <p className="font-mono text-[0.65rem] tracking-[0.2em] text-slate-soft uppercase">
                  {item.kicker}
                </p>
                <h2 className="mt-3 font-display text-xl font-semibold text-slate-deep group-hover:text-terracotta">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-mid">{item.body}</p>
                <p className="mt-4 inline-block border border-slate/20 px-2 py-1 text-[0.65rem] font-semibold tracking-wide text-slate-soft uppercase">
                  {item.badge}
                </p>
              </a>
            ),
          )}
        </div>
      </section>

      <section id="checklist" className="border-t border-slate/15 bg-slate-deep text-paper">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
          <p className="font-mono text-[0.7rem] tracking-[0.22em] text-paper/55 uppercase">
            Pre-design → engineering
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
            Engineering handoff checklist
          </h2>
          <p className="mt-3 max-w-2xl text-paper/70">
            Required inputs before structural calculations begin. Print or share with your
            PE before the first kickoff.
          </p>
          <ol className="mt-8 max-w-2xl space-y-3">
            {checklistItems.map((item, index) => (
              <li key={item} className="flex gap-3 border-b border-paper/10 pb-3 text-sm">
                <span className="font-mono text-terracotta-soft">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="rfi" className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
          Field RFI template
        </p>
        <h2 className="mt-3 font-display text-2xl font-bold text-slate-deep sm:text-3xl">
          One page. One question. Clear response.
        </h2>
        <p className="mt-3 max-w-2xl text-slate-mid">
          Use this structure for job-site RFIs—especially on ADU and remodel work where
          detail conflicts show up late.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {rfiFields.map((field) => (
            <li
              key={field}
              className="border border-slate/15 bg-white/35 px-4 py-3 text-sm text-slate-deep"
            >
              {field}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-slate-soft">
          Need the ADU permit matrix?{' '}
          <Link to="/adu-guide#permit-matrix" className="text-terracotta underline-offset-2 hover:underline">
            Open the jurisdiction cheat sheet
          </Link>
          .
        </p>
      </section>
    </PageShell>
  )
}
