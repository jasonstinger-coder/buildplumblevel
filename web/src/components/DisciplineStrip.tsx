const disciplines = [
  {
    label: 'Design',
    word: 'BUILD',
    color: 'text-slate',
    detail: 'Architects & residential designers',
  },
  {
    label: 'Structure',
    word: 'PLUMB',
    color: 'text-terracotta',
    detail: 'Structural, civil & MEP engineers',
  },
  {
    label: 'Execution',
    word: 'LEVEL',
    color: 'text-sage-deep',
    detail: 'GCs & design-build firms',
  },
] as const

export function DisciplineStrip() {
  return (
    <section
      id="directory"
      aria-labelledby="disciplines-heading"
      className="border-t border-slate/15 bg-slate-deep text-paper"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <h2
          id="disciplines-heading"
          className="overflow-visible pb-1 font-display text-2xl leading-[1.15] font-bold tracking-tight sm:text-3xl"
        >
          One directory. Three disciplines. Zero friction.
        </h2>
        <p className="mt-3 max-w-2xl text-base text-paper/70">
          Filter San Diego AECO pros by discipline, tech stack (Revit, AutoCAD,
          Bluebeam, Procore, Buildertrend, AI/MCP), and zone tags—ADUs, Coastal
          Overlay, WUI, hillside, and more.
        </p>

        <ul className="mt-12 grid gap-10 sm:grid-cols-3">
          {disciplines.map((item) => (
            <li key={item.word} className="border-t border-paper/15 pt-5">
              <p className={`font-display text-sm font-bold tracking-[0.22em] ${item.color}`}>
                {item.word}
              </p>
              <p className="mt-2 font-display text-xl font-semibold">{item.label}</p>
              <p className="mt-2 text-sm text-paper/65">{item.detail}</p>
            </li>
          ))}
        </ul>

        <div
          id="claim"
          className="mt-16 border border-paper/15 bg-slate px-6 py-8 sm:px-8"
        >
          <h3 className="overflow-visible pb-1 font-display text-xl leading-[1.15] font-semibold">
            Claim your listing or apply to be listed
          </h3>
          <p className="mt-2 max-w-xl text-sm text-paper/70">
            MVP intake posts to <code className="text-sage-soft">/api/claim-apply</code>{' '}
            on the Cloudflare Worker (D1). Seeded profiles and filters land next.
          </p>
          <a
            href="mailto:hello@buildplumblevel.com?subject=Claim%20%2F%20Apply%20to%20List"
            className="mt-6 inline-block bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
          >
            Start claim / apply
          </a>
        </div>
      </div>
    </section>
  )
}
