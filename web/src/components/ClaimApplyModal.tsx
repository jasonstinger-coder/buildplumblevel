import { useEffect, useId, useState } from 'react'
import type { FormEvent } from 'react'

type Props = {
  open: boolean
  onClose: () => void
  defaultKind?: 'claim' | 'apply'
  targetProId?: string | null
  firmHint?: string | null
}

type Status =
  | { type: 'idle' }
  | { type: 'submitting' }
  | { type: 'success'; id: string }
  | { type: 'error'; message: string }

export function ClaimApplyModal({
  open,
  onClose,
  defaultKind = 'apply',
  targetProId = null,
  firmHint = null,
}: Props) {
  const titleId = useId()
  const [kind, setKind] = useState<'claim' | 'apply'>(defaultKind)
  const [firmName, setFirmName] = useState(firmHint ?? '')
  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [website, setWebsite] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<Status>({ type: 'idle' })

  useEffect(() => {
    if (!open) return
    setKind(defaultKind)
    setFirmName(firmHint ?? '')
    setStatus({ type: 'idle' })
  }, [open, defaultKind, firmHint])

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
    setStatus({ type: 'submitting' })
    try {
      const res = await fetch('/api/claim-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          firm_name: firmName.trim(),
          contact_name: contactName.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          website: website.trim() || undefined,
          message: message.trim() || undefined,
          target_pro_id: targetProId || undefined,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        id?: string
        error?: string
      }
      if (!res.ok) {
        throw new Error(body.error || `Submission failed (${res.status})`)
      }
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
              Claim or apply
            </h3>
            <p className="mt-1 text-sm text-slate-mid">
              Submit directly to the Worker intake API. We review every request.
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
              Request received
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-mid">
              Thanks — your {kind} for <strong>{firmName}</strong> is in the queue
              (ref <code className="text-xs">{status.id.slice(0, 8)}</code>). We will
              follow up by email.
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
            <fieldset className="flex gap-3">
              <legend className="sr-only">Request type</legend>
              {(['claim', 'apply'] as const).map((option) => (
                <label
                  key={option}
                  className={`flex-1 cursor-pointer border px-3 py-2 text-center text-sm font-semibold capitalize transition ${
                    kind === option
                      ? 'border-terracotta bg-terracotta/10 text-terracotta'
                      : 'border-slate/20 text-slate-mid hover:border-slate/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="kind"
                    value={option}
                    checked={kind === option}
                    onChange={() => setKind(option)}
                    className="sr-only"
                  />
                  {option}
                </label>
              ))}
            </fieldset>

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
              <span className="mb-1.5 block font-medium text-slate-deep">Contact name</span>
              <input
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-deep">Phone</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-deep">Website</span>
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
                />
              </label>
            </div>

            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-deep">Message</span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full resize-y border border-slate/20 bg-white px-3 py-2.5 outline-none transition focus:border-terracotta"
                placeholder="Licenses, tech stack, zones you cover…"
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
              {status.type === 'submitting' ? 'Submitting…' : 'Submit request'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
