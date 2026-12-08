import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'
import { Hero } from '../components/Hero'
import { DirectorySection } from '../components/DirectorySection'
import { HowItWorksSection } from '../components/HowItWorksSection'

export function HomePage() {
  return (
    <div className="min-h-svh bg-paper text-ink">
      <SiteHeader solid={false} />
      <main>
        <Hero />
        <DirectorySection />
        <HowItWorksSection />
      </main>
      <SiteFooter />
    </div>
  )
}
