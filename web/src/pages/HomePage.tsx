import { SiteHeader } from '../components/SiteHeader'
import { Hero } from '../components/Hero'
import { DirectorySection } from '../components/DirectorySection'

export function HomePage() {
  return (
    <div className="min-h-svh bg-paper text-ink">
      <SiteHeader />
      <main>
        <Hero />
        <DirectorySection />
      </main>
    </div>
  )
}
