import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ClaimListingDialog } from '../components/ClaimListingDialog'
import { PageShell } from '../components/PageShell'
import {
  addFirmToHandoffPacket,
  fetchFirms,
  isPublicContactVisible,
  profilePath,
  type Listing,
} from '../lib/directory'
import { Link, useRouter } from '../lib/router'
import {
  aboutCopy,
  disciplineEyebrow,
  downloadText,
  fieldVideoUrl,
  jurisdictionExperience,
  licenseBadge,
  preferredCollaborators,
  primarySpecialty,
  serviceAreaLine,
  specJson,
  specMarkdown,
  statusBadge,
  techStackPills,
  turnaroundCallout,
  yearsBadge,
  youtubeId,
} from '../lib/profile'

type Props = {
  slug?: string
  firmId?: string
}

export function ProProfilePage({ slug, firmId }: Props) {
  const { navigate } = useRouter()
  const [firms, setFirms] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [introOpen, setIntroOpen] = useState(false)
  const [claimOpen, setClaimOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchFirms()
      .then((rows) => {
        if (cancelled) return
        setFirms(rows)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load firms')
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [slug, firmId])

  const firm = useMemo(() => {
    const key = (slug || firmId || '').trim().toLowerCase()
    if (!key) return undefined
    return firms.find(
      (row) =>
        row.slug.toLowerCase() === key ||
        row.id.toLowerCase() === key,
    )
  }, [firms, slug, firmId])

  const collaborators = useMemo(
    () => (firm ? preferredCollaborators(firm, firms) : []),
    [firm, firms],
  )

  useEffect(() => {
    if (!firm) return
    const previous = document.title
    document.title = `${firm.firm_name} — Handoff Spec Sheet · Build Plumb Level`
    return () => {
      document.title = previous
    }
  }, [firm])

  const directoryHref = firm
    ? `/?discipline=${encodeURIComponent(String(firm.discipline))}#directory`
    : '/#directory'

  return (
    <PageShell>
      <div id="profile-sheet">
        {loading ? (
          <ProfileStatus
            title="Loading firm profile"
            body="Pulling this listing from the live San Diego directory."
          />
        ) : error ? (
          <ProfileStatus title="Directory unavailable" body={error} />
        ) : !firm ? (
          <ProfileStatus
            title="Firm not in the directory"
            body="That profile link does not match a live listing. Return to the San Diego directory and open a firm card."
          />
        ) : (
          <ProfileBody
            firm={firm}
            collaborators={collaborators}
            directoryHref={directoryHref}
            onIntro={() => setIntroOpen(true)}
            onClaim={() => setClaimOpen(true)}
            onHandoff={() => {
              addFirmToHandoffPacket(firm)
              navigate(`/handoff?firm=${encodeURIComponent(firm.slug)}`)
            }}
          />
        )}
      </div>

      {firm && introOpen ? (
        <IntroDrawer
          firm={firm}
          onClose={() => setIntroOpen(false)}
          onOpenHandoff={(projectAddress) => {
            addFirmToHandoffPacket(firm, projectAddress)
            setIntroOpen(false)
            navigate(`/handoff?firm=${encodeURIComponent(firm.slug)}`)
          }}
        />
      ) : null}

      {firm ? (
        <ClaimListingDialog
          firm={firm}
          open={claimOpen}
          onClose={() => setClaimOpen(false)}
        />
      ) : null}
    </PageShell>
  )
}

function ProfileStatus({ title, body }: { title: string; body: string }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-32 pb-20 sm:px-8">
      <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
        Pro profile
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold text-slate-deep">{title}</h1>
      <p className="mt-3 max-w-xl text-slate-mid">{body}</p>
      <Link
        to="/#directory"
        className="mt-8 inline-block bg-slate px-5 py-3 text-sm font-semibold text-paper transition hover:bg-slate-deep"
      >
        ← Back to San Diego directory
      </Link>
    </section>
  )
}

function ProfileBody({
  firm,
  collaborators,
  directoryHref,
  onIntro,
  onClaim,
  onHandoff,
}: {
  firm: Listing
  collaborators: ReturnType<typeof preferredCollaborators>
  directoryHref: string
  onIntro: () => void
  onClaim: () => void
  onHandoff: () => void
}) {
  const eyebrow = disciplineEyebrow(firm)
  const badge = statusBadge(firm)
  const about = aboutCopy(firm)
  const tech = techStackPills(firm)
  const jurisdictions = jurisdictionExperience(firm)
  const turnaround = turnaroundCallout(firm)
  const video = fieldVideoUrl(firm)
  const videoKey = youtubeId(video)
  const publicContact = isPublicContactVisible(firm.status)

  function downloadSpecs() {
    const markdown = specMarkdown(firm, collaborators)
    const json = specJson(firm, collaborators)
    downloadText(
      `${firm.slug}-handoff-spec.md`,
      `${markdown}\n## Machine-readable summary\n\n\`\`\`json\n${json}\n\`\`\`\n`,
      'text/markdown;charset=utf-8',
    )
  }

  return (
    <>
      <section className="relative overflow-hidden border-b border-slate/15">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(110%_80%_at_85%_0%,color-mix(in_srgb,var(--color-sage)_16%,transparent),transparent_52%),radial-gradient(80%_70%_at_0%_100%,color-mix(in_srgb,var(--color-terracotta)_12%,transparent),transparent_48%),linear-gradient(165deg,#ebe6dc_0%,#f0ebe3_48%,#e4e9e5_100%)]" />
          <div className="drafting-grid absolute inset-0 opacity-50" />
          <div className="drafting-grid-fine absolute inset-0 opacity-30 mix-blend-multiply" />
        </div>

        <div className="relative mx-auto max-w-6xl px-5 pt-28 pb-10 sm:px-8 sm:pt-32 sm:pb-12">
          <Link
            to={directoryHref}
            className="inline-flex items-center gap-2 font-mono text-[0.68rem] font-medium tracking-[0.18em] text-slate-soft uppercase transition hover:text-terracotta"
          >
            ← Back to San Diego directory / {eyebrow}
          </Link>

          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 max-w-3xl">
              <p className="font-display text-[0.72rem] font-semibold tracking-[0.28em] text-terracotta uppercase">
                {eyebrow}
              </p>
              <h1 className="mt-3 font-grotesk text-4xl leading-[1.05] font-semibold tracking-tight text-slate-deep sm:text-5xl lg:text-6xl">
                {firm.firm_name}
              </h1>
              <p className="mt-4 text-base text-slate-mid sm:text-lg">{serviceAreaLine(firm)}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                <li className="border border-slate/20 bg-white/55 px-2.5 py-1 font-mono text-[0.65rem] tracking-wide text-slate-deep uppercase">
                  {licenseBadge(firm)}
                </li>
                <li
                  className={`border bg-white/55 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide uppercase ${badge.tone}`}
                >
                  {badge.label}
                </li>
                <li className="border border-slate/20 bg-white/55 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-slate-mid uppercase">
                  {yearsBadge(firm)}
                </li>
                <li className="border border-terracotta/35 bg-white/55 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-terracotta uppercase">
                  {primarySpecialty(firm)}
                </li>
              </ul>
            </div>

            <div className="print:hidden flex shrink-0 flex-col gap-3 sm:flex-row lg:w-64 lg:flex-col">
              <button
                type="button"
                onClick={onIntro}
                className="bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
              >
                Request Project Intro
              </button>
              <button
                type="button"
                onClick={downloadSpecs}
                className="border border-slate/30 bg-paper/70 px-5 py-3 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
              >
                Download Handoff Specs
              </button>
            </div>
          </div>

          {firm.status === 'unclaimed' ? (
            <div className="print:hidden mt-8 flex flex-col gap-3 border border-slate/15 bg-white/55 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-mid">
                Baseline technical profile. Link your firm&apos;s website to unlock direct
                contact info, update your CAD/BIM standards, and receive pre-qualified
                project intros.
              </p>
              <button
                type="button"
                onClick={onClaim}
                className="shrink-0 bg-terracotta px-3.5 py-2 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
              >
                Link Your Firm&apos;s Website
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#f3eee6_0%,#f0ebe3_40%,#e7ece8_100%)]" />
          <div className="drafting-grid absolute inset-0 opacity-40" />
        </div>
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.75fr)] lg:items-start">
          <div className="space-y-10">
            <section aria-labelledby="about-scope">
              <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
                01
              </p>
              <h2 id="about-scope" className="mt-2 font-display text-2xl font-bold text-slate-deep">
                About &amp; Scope
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-mid">{about.lede}</p>
              <ul className="mt-6 space-y-2">
                {about.scope.map((item) => (
                  <li
                    key={item}
                    className="border-b border-slate/10 pb-2 text-sm text-slate-deep"
                  >
                    {item}
                  </li>
                ))}
              </ul>
              {publicContact ? (
                <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="font-mono text-[0.65rem] tracking-[0.16em] text-slate-soft uppercase">
                      Phone
                    </dt>
                    <dd className="mt-1 text-slate-deep">{firm.public_phone || 'Not listed'}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[0.65rem] tracking-[0.16em] text-slate-soft uppercase">
                      Email
                    </dt>
                    <dd className="mt-1 break-all text-slate-deep">
                      {firm.public_email ? (
                        <a href={`mailto:${firm.public_email}`} className="hover:text-terracotta">
                          {firm.public_email}
                        </a>
                      ) : (
                        'Not listed'
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[0.65rem] tracking-[0.16em] text-slate-soft uppercase">
                      Web
                    </dt>
                    <dd className="mt-1 break-all text-slate-deep">
                      {firm.website_url ? (
                        <a
                          href={firm.website_url}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:text-terracotta"
                        >
                          {firm.website_url.replace(/^https?:\/\//, '')}
                        </a>
                      ) : (
                        'Not listed'
                      )}
                    </dd>
                  </div>
                </dl>
              ) : null}
            </section>

            <section aria-labelledby="field-notes">
              <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
                02
              </p>
              <h2 id="field-notes" className="mt-2 font-display text-2xl font-bold text-slate-deep">
                Field Notes / Project Walkthrough
              </h2>
              {videoKey ? (
                <div className="mt-5 overflow-hidden border border-slate/15 bg-slate-deep shadow-[0_18px_50px_-28px_rgba(26,35,48,0.7)]">
                  <div className="aspect-video">
                    <iframe
                      title={`${firm.firm_name} project walkthrough`}
                      src={`https://www.youtube-nocookie.com/embed/${videoKey}`}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              ) : (
                <FieldNoteCard firm={firm} techTags={tech.tags} />
              )}
            </section>

            <section aria-labelledby="collaborators">
              <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
                03
              </p>
              <h2 id="collaborators" className="mt-2 font-display text-2xl font-bold text-slate-deep">
                Preferred Collaborators
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-mid">
                Complementary firms from the same San Diego handoff ecosystem — the trades
                this profile usually sits beside on a first packet.
              </p>
              {collaborators.length === 0 ? (
                <p className="mt-5 border border-slate/15 bg-white/50 px-4 py-5 text-sm text-slate-mid">
                  No complementary firms are in the directory yet.
                </p>
              ) : (
                <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {collaborators.map((card) => (
                    <li key={card.firm.id}>
                      <Link
                        to={profilePath(card.firm)}
                        className="flex h-full flex-col border border-slate/15 bg-white/60 px-4 py-4 transition hover:border-terracotta"
                      >
                        <span className="font-mono text-[0.62rem] tracking-[0.16em] text-terracotta uppercase">
                          {card.slotLabel}
                        </span>
                        <span className="mt-2 font-display text-lg font-semibold text-slate-deep">
                          {card.firm.firm_name}
                        </span>
                        <span className="mt-1 text-sm text-slate-mid">
                          {card.firm.specialty || card.firm.discipline}
                          {card.firm.city ? ` · ${card.firm.city}` : ''}
                        </span>
                        <span className="mt-4 text-sm font-semibold text-slate">
                          View profile →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside id="profile-spec" className="lg:sticky lg:top-24">
            <div className="border border-slate/20 bg-white/75 px-5 py-6 shadow-[0_24px_60px_-36px_rgba(26,35,48,0.65)]">
              <p className="font-mono text-[0.68rem] tracking-[0.22em] text-slate-soft uppercase">
                Technical spec sheet
              </p>
              <h2 className="mt-2 font-display text-xl font-bold text-slate-deep">
                {firm.firm_name}
              </h2>

              <div className="mt-6">
                <h3 className="text-sm font-semibold text-slate-deep">Tech Stack &amp; CAD Standards</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {tech.tags.map((tag) => (
                    <li
                      key={tag}
                      className="border border-slate/15 bg-paper px-2.5 py-1 text-xs font-medium text-slate-deep"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs leading-relaxed text-slate-soft">
                  {tech.isDefault
                    ? 'Directory baseline for this specialty until the firm publishes CAD standards.'
                    : 'Published on the verified listing.'}
                </p>
              </div>

              <div className="mt-6 border-t border-slate/10 pt-5">
                <h3 className="text-sm font-semibold text-slate-deep">
                  San Diego Jurisdiction Experience
                </h3>
                <ul className="mt-3 space-y-3">
                  {jurisdictions.map((row) => (
                    <li key={row.id} className="flex gap-2.5 text-sm">
                      <span aria-hidden="true" className="mt-0.5 text-sage-deep">
                        ✓
                      </span>
                      <span>
                        <span className="block font-medium text-slate-deep">{row.label}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-slate-soft">
                          {row.detail}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border border-terracotta/30 bg-terracotta/8 px-4 py-4">
                <p className="font-mono text-[0.65rem] tracking-[0.18em] text-terracotta uppercase">
                  Typical turnaround
                </p>
                <p className="mt-2 font-grotesk text-3xl font-semibold tracking-tight text-slate-deep">
                  {turnaround.metric}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-mid">{turnaround.detail}</p>
              </div>

              <div className="mt-6 border border-slate/15 bg-paper/80 px-4 py-4">
                <p className="font-mono text-[0.65rem] tracking-[0.18em] text-slate-soft uppercase">
                  A clearer first handoff
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-mid">
                  Drop {firm.firm_name} onto the project packet with the complementary
                  trades already suggested above.
                </p>
                <button
                  type="button"
                  onClick={onHandoff}
                  className="print:hidden mt-4 w-full bg-slate px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-slate-deep"
                >
                  Launch handoff with this firm
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}

function FieldNoteCard({ firm, techTags }: { firm: Listing; techTags: string[] }) {
  return (
    <div className="mt-5 border border-slate/20 bg-[#f7f4ee] shadow-[0_18px_50px_-28px_rgba(26,35,48,0.55)]">
      <div className="flex items-center justify-between border-b border-slate/15 px-4 py-2">
        <p className="font-mono text-[0.65rem] tracking-[0.2em] text-slate-soft uppercase">
          Field note · Spec preview
        </p>
        <p className="font-mono text-[0.65rem] text-slate-soft">A0.1</p>
      </div>
      <div className="relative min-h-56 overflow-hidden px-5 py-6">
        <div aria-hidden="true" className="drafting-grid-fine pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative max-w-md border border-slate/25 bg-white/80 px-4 py-4">
          <p className="font-mono text-[0.62rem] tracking-[0.18em] text-terracotta uppercase">
            No walkthrough attached
          </p>
          <p className="mt-2 font-grotesk text-2xl font-semibold tracking-tight text-slate-deep">
            {firm.firm_name}
          </p>
          <dl className="mt-4 space-y-1.5 text-sm text-slate-mid">
            <div className="flex justify-between gap-4">
              <dt>Discipline</dt>
              <dd className="text-right text-slate-deep">{disciplineEyebrow(firm)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Base</dt>
              <dd className="text-right text-slate-deep">{firm.city || 'San Diego County'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Formats</dt>
              <dd className="text-right text-slate-deep">{techTags.slice(0, 2).join(' · ')}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-slate-soft">
            A project walkthrough embeds here when the firm adds a YouTube URL. Until then
            this sheet is the handoff preview.
          </p>
        </div>
      </div>
    </div>
  )
}

const INTRO_TIMELINES: { id: string; label: string }[] = [
  { id: 'pre-design', label: 'Pre-design / feasibility' },
  { id: 'schematic', label: 'Schematic / early engineering' },
  { id: 'permit-ready', label: 'Permit package' },
  { id: 'under-construction', label: 'Under construction / RFI phase' },
]

const introFieldClass =
  'w-full border border-slate/20 bg-white/80 px-3 py-2.5 outline-none transition focus:border-terracotta'

type IntroStatus =
  | { type: 'idle' }
  | { type: 'submitting' }
  | { type: 'success'; id: string; createdAt: string | null }
  | { type: 'error'; message: string }

function IntroDrawer({
  firm,
  onClose,
  onOpenHandoff,
}: {
  firm: Listing
  onClose: () => void
  onOpenHandoff: (projectAddress: string) => void
}) {
  const [address, setAddress] = useState('')
  const [scope, setScope] = useState('')
  const [timeline, setTimeline] = useState('schematic')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<IntroStatus>({ type: 'idle' })

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setStatus({ type: 'submitting' })
    try {
      const res = await fetch('/api/intros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firm_id: firm.id,
          project_address: address.trim(),
          scope: scope.trim(),
          timeline,
          requester_name: name.trim(),
          requester_email: email.trim(),
          requester_phone: phone.trim() || undefined,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        id?: string
        created_at?: string | null
        error?: string
      }
      if (!res.ok) throw new Error(body.error || `Intro request failed (${res.status})`)
      addFirmToHandoffPacket(firm, address.trim())
      setStatus({
        type: 'success',
        id: body.id || 'received',
        createdAt: body.created_at ?? null,
      })
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Intro request failed',
      })
    }
  }

  return (
    <div className="print:hidden fixed inset-0 z-40 flex justify-end">
      <button
        type="button"
        aria-label="Close project intro"
        className="absolute inset-0 bg-slate-deep/40"
        onClick={onClose}
      />
      <div className="relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-slate/15 bg-paper px-6 py-8 shadow-2xl">
        <p className="font-mono text-[0.68rem] tracking-[0.2em] text-terracotta uppercase">
          Project intro
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-slate-deep">
          Request an intro to {firm.firm_name}
        </h2>
        {status.type === 'success' ? (
          <div className="mt-6 border border-sage/30 bg-sage/10 px-4 py-5">
            <p className="font-display text-lg font-semibold text-sage-deep">
              Intro request received
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-mid">
              {firm.firm_name} is on your handoff packet, and the request is saved. This
              does not email the firm.
            </p>
            <dl className="mt-4 space-y-1 text-sm text-slate-deep">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-soft">Reference</dt>
                <dd className="font-mono text-xs">{status.id.slice(0, 8)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-soft">Recorded</dt>
                <dd>{status.createdAt ? formatStamp(status.createdAt) : 'Just now'}</dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenHandoff(address.trim())}
                className="bg-slate px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-slate-deep"
              >
                Open handoff packet
              </button>
              <button
                type="button"
                onClick={onClose}
                className="border border-slate/25 px-4 py-2.5 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
              >
                Stay on profile
              </button>
            </div>
          </div>
        ) : (
          <form className="mt-6 flex flex-1 flex-col" onSubmit={onSubmit}>
            <p className="text-sm leading-relaxed text-slate-mid">
              Tell us the parcel and who to reach. The request is stored with this firm
              and the handoff packet is pre-selected.
            </p>
            <label className="mt-5 block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">
                Project address or APN
              </span>
              <input
                required
                autoFocus
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Street address or assessor parcel number"
                className={introFieldClass}
              />
            </label>
            <label className="mt-4 block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Scope</span>
              <textarea
                required
                rows={4}
                value={scope}
                onChange={(event) => setScope(event.target.value)}
                placeholder="ADU, structural remodel, septic, grading…"
                className="w-full resize-y border border-slate/20 bg-white/80 px-3 py-2.5 outline-none transition focus:border-terracotta"
              />
            </label>
            <label className="mt-4 block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Target timeline</span>
              <select
                value={timeline}
                onChange={(event) => setTimeline(event.target.value)}
                className={introFieldClass}
              >
                {INTRO_TIMELINES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Your name</span>
              <input
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={introFieldClass}
              />
            </label>
            <label className="mt-4 block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={introFieldClass}
              />
            </label>
            <label className="mt-4 block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Phone</span>
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={introFieldClass}
              />
            </label>
            {status.type === 'error' ? (
              <p className="mt-4 border border-terracotta/30 bg-terracotta/10 px-3 py-2 text-sm text-terracotta-deep">
                {status.message}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={status.type === 'submitting'}
                className="bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep disabled:opacity-60"
              >
                {status.type === 'submitting' ? 'Sending…' : 'Submit intro request'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="border border-slate/25 px-5 py-3 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

function formatStamp(value: string): string {
  const parsed = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString()
}
