import type { ReactNode } from 'react'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

type Props = {
  children: ReactNode
  /** Use solid header on inner pages (no full-bleed hero underlay). */
  solidHeader?: boolean
}

export function PageShell({ children, solidHeader = true }: Props) {
  return (
    <div className="min-h-svh bg-paper text-ink">
      <SiteHeader solid={solidHeader} />
      <main>{children}</main>
      <SiteFooter />
    </div>
  )
}
