import { useEffect, useId, useState } from 'react'
import type { FormEvent } from 'react'

export type ClaimPrefill = {
  listingId?: string
  firmName?: string
  discipline?: string
  kind?: 'claim' | 'apply'
}

type Props = {
  open: boolean
  onClose: () => void
  prefill?: ClaimPrefill | null
}

type Status =
  | { type: 'idle' }
  | { type: 'submitting' }
  | { type: 'success'; id: string }
  | { type: 'error'; message: string }

const TECH_OPTIONS = [
  'Revit',
  'AutoCAD',
  'Bluebeam',
  'Procore',
  'Buildertrend',
  'AI/MCP',
]

const ZONE_OPTIONS = ['ADUs', 'Coastal Overlay', 'WUI', 'Hillside']

const WEB_MIGRATION_FLAG =
  "Don't have a fast, modern website yet? Ask about a lightweight Build Plumb Level micro-site or domain transfer."

export function ClaimApplyModal({ open, onClose, prefill = null }: Props) {
  const titleId = useId()
  const [kind, setKind] = useState<'claim' | 'apply'>(prefill?.kind ?? 'claim')
  const [firmName, setFirmName] = useState('')
  const [discipline, setDiscipline] = useState('')
  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [wantsMicroSite, setWantsMicroSite] = useState(false)
  const [notes, setNotes] = useState('')
  const [techStack, setTechStack] = useState<string[]>([])
  const [zoneTags, setZoneTags] = useState<string[]>([])
  const [status, setStatus] = useState<Status>({ type: 'idle' })

  useEffect(() => {
    if (!open) return
    setKind(prefill?.kind ?? 'claim')
    setFirmName(prefill?.firmName ?? '')
    setDiscipline(prefill?.discipline ?? '')
    setContactName('')
    setEmail('')
    setPhone('')
    setWebsiteUrl('')
    setWantsMicroSite(false)
    setNotes('')
    setTechStack([])
    setZoneTags([])
    setStatus({ type: 'idle' })
  }, [open, prefill])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  function toggle(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setStatus({ type: 'submitting' })
    try {
      const res = await fetch('/api/claim-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          listing_id: prefill?.listingId,
          firm_name: firmName.trim(),
          discipline: discipline.trim() || undefined,
          contact_name: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          website_url: websiteUrl.trim(),
          notes: [notes.trim(), wantsMicroSite ? WEB_MIGRATION_FLAG : '']
            .filter(Boolean)
            .join('\n') || undefined,
          tech_stack: techStack,
          zone_tags: zoneTags,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        id?: string
        error?: string
      }
      if (!res.ok) throw new Error(body.error || `Submission failed (${res.status})`)
      setStatus({ type: 'success', id: body.id || 'received' })
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Submission failed',
      })
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-deep/55 p-4 sm:items-center"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90svh] w-full max-w-lg overflow-y-auto border border-slate/20 bg-paper p-6 shadow-xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id={titleId} className="font-display text-xl font-semibold text-slate-deep">
              Link Your Firm&apos;s Website &amp; Technical Specs
            </h3>
            <p className="mt-1 text-sm text-slate-mid">
              Connect the public site and the CAD standards peers already use.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-slate-soft transition hover:text-terracotta"
          >
            Close
          </button>
        </div>

        {status.type === 'success' ? (
          <div className="mt-8 border border-sage/30 bg-sage/10 px-4 py-5">
            <p className="font-display text-lg font-semibold text-sage-deep">
              Website link received
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-mid">
              Thanks — we saved the website link for <strong>{firmName}</strong>{' '}
              (ref <code className="text-xs">{status.id.slice(0, 8)}</code>). After review,
              your website and public contact details go live.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 bg-slate px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-slate-deep"
            >
              Done
            </button>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="block text-sm">
                <span className="mb-1.5 block font-display text-base font-semibold text-slate-deep">
                  Firm Website URL
                </span>
                <input
                  required
                  type="url"
                  placeholder="https://"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full border border-slate/20 bg-white px-3 py-2.5 text-base outline-none transition focus:border-terracotta"
                />
              </label>
              <label className="mt-3 flex items-start gap-2 text-sm text-slate-mid">
                <input
                  type="checkbox"
                  checked={wantsMicroSite}
                  onChange={(e) => setWantsMicroSite(e.target.checked)}
                  className="mt-1 accent-terracotta"
                />
                <span>{WEB_MIGRATION_FLAG}</span>
              </label>
            </div>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Firm name</span>
              <input
                required
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
                className="w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Discipline</span>
              <select
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
                className="w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
              >
                <option value="">Select…</option>
                <option value="Build">Build</option>
                <option value="Plumb">Plumb</option>
                <option value="Level">Level</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Your name</span>
              <input
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Work email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Phone</span>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
              />
            </label>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-deep">Tech stack</legend>
              <div className="flex flex-wrap gap-2">
                {TECH_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => toggle(techStack, option, setTechStack)}
                    className={`border px-2.5 py-1 text-xs font-medium transition ${
                      techStack.includes(option)
                        ? 'border-terracotta bg-terracotta/10 text-terracotta'
                        : 'border-slate/20 text-slate-mid'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-deep">Zone tags</legend>
              <div className="flex flex-wrap gap-2">
                {ZONE_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => toggle(zoneTags, option, setZoneTags)}
                    className={`border px-2.5 py-1 text-xs font-medium transition ${
                      zoneTags.includes(option)
                        ? 'border-sage bg-sage/10 text-sage-deep'
                        : 'border-slate/20 text-slate-mid'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Notes</span>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full resize-y border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
              />
            </label>

            {status.type === 'error' ? (
              <p className="border border-terracotta/30 bg-terracotta/10 px-3 py-2 text-sm text-terracotta-deep">
                {status.message}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={status.type === 'submitting'}
              className="w-full bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep disabled:opacity-60"
            >
              {status.type === 'submitting' ? 'Submitting…' : "Link Your Firm's Website"}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
