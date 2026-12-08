import { Link } from '../lib/router'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { Hero } from '../components/Hero'
import { DirectorySection } from '../components/DirectorySection'
import { HowItWorksSection } from '../components/HowItWorksSection'

const GUIDE_CARDS = [
  {
    step: '01',
    title: 'Handoff Tools',
    body: 'Name the parcel, pick the San Diego team, and export one brief before the first drawing set.',
    to: '/handoff',
    label: 'Open handoff tools',
  },
  {
    step: '02',
    title: 'SD ADU Guide',
    body: 'See what a pre-approved ADU plan covers, and which city or county rules still apply to the site.',
    to: '/adu-guide',
    label: 'Read the ADU guide',
  },
  {
    step: '03',
    title: 'Permit Cheat Sheet',
    body: 'Walk the plan-check sequence for DSD, PDS, septic, coastal, and fire-zone reviews.',
    to: '/permit-cheat-sheet',
    label: 'Open the cheat sheet',
  },
]

function GuideCards() {
  return (
    <section className="border-t border-slate/15 bg-paper">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
          Guides &amp; handoff tools
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold text-slate-deep">
          Start with the handoff, then the local rules.
        </h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {GUIDE_CARDS.map((card) => (
            <li key={card.to} className="border border-slate/15 bg-white/70 px-5 py-6">
              <p className="font-mono text-[0.68rem] tracking-[0.18em] text-terracotta uppercase">
                {card.step}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-deep">{card.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-mid">{card.body}</p>
              <Link
                to={card.to}
                className="mt-5 inline-block text-sm font-semibold text-slate transition hover:text-terracotta"
              >
                {card.label} →
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function HomePage() {
  return (
    <div className="min-h-svh bg-paper text-ink">
      <SiteHeader solid={false} />
      <main>
        <Hero />
        <HowItWorksSection />
        <GuideCards />
        <DirectorySection />
      </main>
      <SiteFooter />
    </div>
  )
}
