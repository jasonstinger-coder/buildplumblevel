import { useEffect, useId, useState } from 'react'
import type { FormEvent } from 'react'
import type { Listing } from '../lib/directory'

type Props = {
  firm: Listing
  open: boolean
  onClose: () => void
}

type Status =
  | { type: 'idle' }
  | { type: 'submitting' }
  | { type: 'success'; id: string; createdAt: string | null }
  | { type: 'error'; message: string }

const LICENSE_TYPES = ['AIA', 'PE', 'CSLB'] as const

const WEB_MIGRATION_FLAG =
  "Don't have a fast, modern website yet? Ask about a lightweight Build Plumb Level micro-site or domain transfer."

const fieldClass =
  'w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta'

export function ClaimListingDialog({ firm, open, onClose }: Props) {
  const titleId = useId()
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [wantsMicroSite, setWantsMicroSite] = useState(false)
  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [licenseType, setLicenseType] = useState<(typeof LICENSE_TYPES)[number]>('PE')
  const [licenseNumber, setLicenseNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState<Status>({ type: 'idle' })

  useEffect(() => {
    if (!open) return
    setWebsiteUrl(firm.website_url ?? '')
    setWantsMicroSite(false)
    setContactName('')
    setEmail('')
    setPhone('')
    setLicenseType('PE')
    setLicenseNumber('')
    setNotes('')
    setStatus({ type: 'idle' })
  }, [open, firm.id])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const website = websiteUrl.trim()
    if (!website && !wantsMicroSite) {
      setStatus({
        type: 'error',
        message: "Add your firm website, or check the box if you want help with a new site.",
      })
      return
    }
    setStatus({ type: 'submitting' })
    try {
      const noteLines = [
        website ? `Firm website: ${website}` : '',
        wantsMicroSite ? WEB_MIGRATION_FLAG : '',
        notes.trim(),
      ].filter(Boolean)
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firm_id: firm.id,
          contact_name: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          license_type: licenseType,
          license_number: licenseNumber.trim(),
          notes: noteLines.join('\n') || undefined,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        id?: string
        created_at?: string | null
        error?: string
      }
      if (!res.ok) throw new Error(body.error || `Claim failed (${res.status})`)
      setStatus({
        type: 'success',
        id: body.id || 'received',
        createdAt: body.created_at ?? null,
      })
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Claim failed',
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
            <p className="font-mono text-[0.65rem] tracking-[0.18em] text-terracotta uppercase">
              Connect your website
            </p>
            <h3 id={titleId} className="mt-1 font-display text-xl font-semibold text-slate-deep">
              Link Your Firm&apos;s Website &amp; Technical Specs
            </h3>
            <p className="mt-1 text-sm text-slate-mid">{firm.firm_name}</p>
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
            <p className="font-display text-lg font-semibold text-sage-deep">Website link received</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-mid">
              We saved the website and technical details for {firm.firm_name}. Direct
              contact stays gated until review.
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
                  type="url"
                  autoFocus
                  placeholder="https://"
                  value={websiteUrl}
                  onChange={(event) => setWebsiteUrl(event.target.value)}
                  className={`${fieldClass} text-base`}
                />
              </label>
              <label className="mt-3 flex items-start gap-2 text-sm text-slate-mid">
                <input
                  type="checkbox"
                  checked={wantsMicroSite}
                  onChange={(event) => setWantsMicroSite(event.target.checked)}
                  className="mt-1 accent-terracotta"
                />
                <span>{WEB_MIGRATION_FLAG}</span>
              </label>
            </div>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Contact name</span>
              <input
                required
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Work email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Phone</span>
              <input
                required
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={fieldClass}
              />
            </label>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-deep">
                California license
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {LICENSE_TYPES.map((type) => (
                  <label
                    key={type}
                    className={`cursor-pointer border px-3 py-2 text-center text-sm font-semibold ${
                      licenseType === type
                        ? 'border-terracotta bg-terracotta/10 text-terracotta'
                        : 'border-slate/20 text-slate-mid'
                    }`}
                  >
                    <input
                      type="radio"
                      name="license-type"
                      value={type}
                      checked={licenseType === type}
                      onChange={() => setLicenseType(type)}
                      className="sr-only"
                    />
                    {type}
                  </label>
                ))}
              </div>
              <label className="mt-3 block text-sm">
                <span className="mb-1.5 block font-medium text-slate-deep">License number</span>
                <input
                  required
                  value={licenseNumber}
                  onChange={(event) => setLicenseNumber(event.target.value)}
                  placeholder="AIA / PE / CSLB number"
                  className={fieldClass}
                />
              </label>
            </fieldset>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Verification notes</span>
              <textarea
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="How we can confirm this license and that you represent the firm"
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

function formatStamp(value: string): string {
  const parsed = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString()
}
