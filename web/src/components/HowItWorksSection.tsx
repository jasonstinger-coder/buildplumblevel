import { Link } from '../lib/router'

const roles = [
  {
    who: 'Homeowners',
    body: 'You see fewer permit surprises. You meet local pros who already work in San Diego. Your project details sit in one Handoff Packet instead of five email threads.',
  },
  {
    who: 'Architects & drafters',
    body: 'You find engineers and builders who use Revit, AutoCAD, and Bluebeam the way you do. Drawings come back with fewer redlines because the team agreed on the files first.',
  },
  {
    who: 'Structural & civil engineers',
    body: 'You get a complete project intake before you open the calc set. Your tech spec sheet and typical turnaround are already on your profile, so the first call starts with the site, not a scavenger hunt.',
  },
  {
    who: 'General contractors',
    body: 'You start with plans a crew can build. You can open the architect and engineer you already trust, instead of guessing who drew the set.',
  },
]

const phases = [
  {
    step: '01',
    title: 'Design',
    body: 'The architect draws the idea. That drawing is not a permit yet.',
  },
  {
    step: '02',
    title: 'Engineer',
    body: 'The engineer checks the ground, the structure, and the rules for that city or county.',
  },
  {
    step: '03',
    title: 'Build',
    body: 'The contractor builds what those two agreed on. Missing notes here become change orders later.',
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative overflow-hidden border-t border-slate/15">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#f3eee6_0%,#f0ebe3_48%,#e7ece8_100%)]" />
        <div className="drafting-grid absolute inset-0 opacity-40" />
      </div>
      <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
          How it works
        </p>
        <h2 className="mt-3 max-w-3xl font-display text-3xl font-bold text-slate-deep sm:text-4xl">
          Fix the handoff before anyone draws the first line.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-mid sm:text-lg">
          A house project has three jobs: design it, engineer it, and build it. Trouble
          starts when those people meet too late. Build Plumb Level lines up the San Diego
          team, and the files they share, while the project is still an idea.
        </p>

        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {phases.map((phase) => (
            <li key={phase.step} className="border border-slate/15 bg-white/75 px-5 py-5">
              <p className="font-mono text-[0.68rem] tracking-[0.18em] text-terracotta uppercase">
                {phase.step}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-deep">
                {phase.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-mid">{phase.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {roles.map((role) => (
            <article key={role.who} className="border border-slate/15 bg-paper/80 px-5 py-6">
              <h3 className="font-display text-lg font-semibold text-slate-deep">{role.who}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-mid">{role.body}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/#directory"
            className="bg-slate px-5 py-3 text-sm font-semibold text-paper transition hover:bg-slate-deep"
          >
            Browse the directory
          </Link>
          <Link
            to="/handoff"
            className="border border-slate/25 bg-white/70 px-5 py-3 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
          >
            Build a handoff packet
          </Link>
        </div>
      </div>
    </section>
  )
}
