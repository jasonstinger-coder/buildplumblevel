import { PageShell } from '../components/PageShell'
import { HowItWorksSection } from '../components/HowItWorksSection'

export function HowItWorksPage() {
  return (
    <PageShell>
      <div className="pt-16">
        <HowItWorksSection />
      </div>
    </PageShell>
  )
}
