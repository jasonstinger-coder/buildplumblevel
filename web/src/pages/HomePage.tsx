import { SiteHeader } from '../components/SiteHeader'
import { Hero } from '../components/Hero'
import { DisciplineStrip } from '../components/DisciplineStrip'

export function HomePage() {
  return (
    <div className="min-h-svh bg-paper text-ink">
      <SiteHeader />
      <main>
        <Hero />
        <DisciplineStrip />
      </main>
    </div>
  )
}
