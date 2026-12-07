import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { Hero } from '../components/Hero'
import { DirectorySection } from '../components/DirectorySection'

export function HomePage() {
  return (
    <div className="min-h-svh bg-paper text-ink">
      <SiteHeader solid={false} />
      <main>
        <Hero />
        <DirectorySection />
      </main>
      <SiteFooter />
    </div>
  )
}
