import { Router, useRouter } from './lib/router'
import { HomePage } from './pages/HomePage'
import { AduGuidePage } from './pages/AduGuidePage'
import { HandoffPage } from './pages/HandoffPage'
import { WhoDoIHirePage } from './pages/WhoDoIHirePage'
import { ApplyPage } from './pages/ApplyPage'
import { PermitCheatSheetPage } from './pages/PermitCheatSheetPage'
import { HowItWorksPage } from './pages/HowItWorksPage'
import { ProProfilePage } from './pages/ProProfilePage'
import { PageShell } from './components/PageShell'
import { Link } from './lib/router'

function NotFoundPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-5 pt-32 pb-20 sm:px-8">
        <h1 className="font-display text-3xl font-bold text-slate-deep">Page not found</h1>
        <p className="mt-3 text-slate-mid">That route is not part of the Build Plumb Level MVP.</p>
        <Link
          to="/"
          className="mt-6 inline-block bg-slate px-5 py-3 text-sm font-semibold text-paper transition hover:bg-slate-deep"
        >
          Back home
        </Link>
      </div>
    </PageShell>
  )
}

function Routes() {
  const { path } = useRouter()

  if (path === '/' || path === '') return <HomePage />
  if (path === '/adu-guide') return <AduGuidePage />
  if (path === '/permit-cheat-sheet') return <PermitCheatSheetPage />
  if (path === '/handoff' || path === '/resources') return <HandoffPage />
  if (path === '/who-do-i-hire') return <WhoDoIHirePage />
  if (path === '/apply') return <ApplyPage />
  if (path === '/how-it-works') return <HowItWorksPage />

  const proMatch = path.match(/^\/pro\/([^/]+)\/?$/)
  if (proMatch) {
    return <ProProfilePage slug={decodeURIComponent(proMatch[1])} />
  }

  const firmMatch = path.match(/^\/firm\/([^/]+)\/?$/)
  if (firmMatch) {
    return <ProProfilePage firmId={decodeURIComponent(firmMatch[1])} />
  }

  const legacyPro = path.match(/^\/pros\/([^/]+)\/?$/)
  if (legacyPro) {
    return <ProProfilePage slug={decodeURIComponent(legacyPro[1])} />
  }

  if (path === '/sample-pro-profile') {
    return <ProProfilePage slug="lovelace-engineering" />
  }

  return <NotFoundPage />
}

export default function App() {
  return (
    <Router>
      <Routes />
    </Router>
  )
}
