import type { ReactNode } from 'react'

type Props = {
  eyebrow: string
  title: ReactNode
  lede: string
  actions?: ReactNode
}

export function UtilityHero({ eyebrow, title, lede, actions }: Props) {
  return (
    <section className="relative overflow-hidden border-b border-slate/15">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(110%_80%_at_80%_0%,color-mix(in_srgb,var(--color-sage)_14%,transparent),transparent_55%),radial-gradient(90%_70%_at_10%_100%,color-mix(in_srgb,var(--color-terracotta)_12%,transparent),transparent_50%),linear-gradient(165deg,#ebe6dc_0%,#f0ebe3_45%,#e3e8e4_100%)]" />
        <div className="drafting-grid absolute inset-0 opacity-55" />
      </div>
      <div className="relative mx-auto max-w-6xl px-5 pt-28 pb-14 sm:px-8 sm:pt-32 sm:pb-16">
        <p className="font-display text-[0.7rem] font-semibold tracking-[0.28em] text-slate-soft uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl overflow-visible pb-1 font-display text-3xl leading-[1.15] font-bold tracking-tight text-slate-deep sm:text-4xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-mid sm:text-lg">
          {lede}
        </p>
        {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </section>
  )
}
