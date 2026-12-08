import { useState, type FormEvent } from 'react'
import { Link } from '../lib/router'
import { PageShell } from '../components/PageShell'
import { UtilityHero } from '../components/UtilityHero'

const benefits = [
  {
    title: 'Zero lead-gen spam',
    body: 'Direct introductions from verified peers and qualified local homeowners.',
  },
  {
    title: 'License & CAD verified',
    body: 'Showcase your AIA, CA PE, or CSLB credentials alongside your Revit / AutoCAD / Bluebeam stack.',
  },
  {
    title: 'Cross-discipline referrals',
    body: 'Link your preferred local architects, engineers, and builders right on your profile.',
  },
]

const TECH_OPTIONS = ['Revit', 'AutoCAD', 'Bluebeam', 'Procore', 'Buildertrend', 'AI/MCP']
const ZONE_OPTIONS = ['ADUs', 'Coastal Overlay', 'WUI', 'Hillside']

type Status =
  | { type: 'idle' }
  | { type: 'submitting' }
  | { type: 'success'; id: string; createdAt: string | null }
  | { type: 'error'; message: string }

export function ApplyPage() {
  const [firmName, setFirmName] = useState('')
  const [discipline, setDiscipline] = useState('')
  const [city, setCity] = useState('')
  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [licenseType, setLicenseType] = useState('PE')
  const [license, setLicense] = useState('')
  const [collaborators, setCollaborators] = useState('')
  const [notes, setNotes] = useState('')
  const [techStack, setTechStack] = useState<string[]>([])
  const [zoneTags, setZoneTags] = useState<string[]>([])
  const [status, setStatus] = useState<Status>({ type: 'idle' })

  function toggle(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setStatus({ type: 'submitting' })
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firm_name: firmName.trim(),
          discipline: discipline.trim(),
          city: city.trim(),
          license_type: licenseType,
          license_number: license.trim(),
          website_url: websiteUrl.trim(),
          contact_name: contactName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          tech_stack: techStack,
          notes: [
            collaborators.trim() ? `Preferred collaborators: ${collaborators.trim()}` : '',
            zoneTags.length ? `Zones: ${zoneTags.join(', ')}` : '',
            notes.trim(),
          ]
            .filter(Boolean)
            .join('\n'),
        }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        id?: string
        created_at?: string | null
        error?: string
      }
      if (!res.ok) throw new Error(body.error || `Submission failed (${res.status})`)
      setStatus({
        type: 'success',
        id: body.id || 'received',
        createdAt: body.created_at ?? null,
      })
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Submission failed',
      })
    }
  }

  return (
    <PageShell>
      <UtilityHero
        eyebrow="San Diego County · Built together"
        title="Get Found by Teams Who Already Speak Your Language."
        lede="A professional profile built around your credentials, your tools, and the people you build with. One local network—every phase."
        actions={
          <a
            href="#application"
            className="bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep"
          >
            Submit application
          </a>
        }
      />

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {benefits.map((item) => (
            <div key={item.title} className="border border-slate/15 bg-white/40 px-5 py-6">
              <h2 className="font-display text-lg font-semibold text-slate-deep">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-mid">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="application" className="border-t border-slate/15 bg-slate-deep text-paper">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="font-mono text-[0.7rem] tracking-[0.22em] text-paper/55 uppercase">
              Build Plumb Level / Professional application
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Review your application
            </h2>
            <p className="mt-3 text-paper/70">
              Your firm, technical standards, and trusted local partners. Submission is an
              application for review—not confirmation of directory approval.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-paper/65">
              <li>01 · Firm &amp; license</li>
              <li>02 · Tech stack &amp; zones</li>
              <li>03 · Preferred partners</li>
            </ul>
            <p className="mt-8 text-sm text-paper/55">
              Already listed?{' '}
              <Link to="/#claim" className="text-terracotta-soft underline-offset-2 hover:underline">
                Claim your free listing
              </Link>
              .
            </p>
          </div>

          {status.type === 'success' ? (
            <div className="border border-sage/35 bg-sage/15 px-6 py-8">
              <p className="font-display text-xl font-semibold text-sage-soft">
                Application received
              </p>
              <p className="mt-3 text-sm leading-relaxed text-paper/75">
                Thanks — we saved <strong>{firmName}</strong> for review (ref{' '}
                <code className="text-xs">{status.id.slice(0, 8)}</code>
                {status.createdAt ? ` · ${status.createdAt} UTC` : ''}). The firm is not
                live in the directory until verification.
              </p>
              <Link
                to="/#directory"
                className="mt-6 inline-block bg-paper px-4 py-2.5 text-sm font-semibold text-slate-deep transition hover:bg-white"
              >
                Back to directory
              </Link>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              className="space-y-4 border border-paper/15 bg-slate px-5 py-6 sm:px-6"
            >
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">Firm name</span>
                <input
                  required
                  value={firmName}
                  onChange={(e) => setFirmName(e.target.value)}
                  className="w-full border border-paper/20 bg-slate-deep px-3 py-2.5 text-paper outline-none transition focus:border-terracotta"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Primary discipline</span>
                  <select
                    required
                    value={discipline}
                    onChange={(e) => setDiscipline(e.target.value)}
                    className="w-full border border-paper/20 bg-slate-deep px-3 py-2.5 text-paper outline-none transition focus:border-terracotta"
                  >
                    <option value="">Select…</option>
                    <option value="Build">Build — Architect / Designer</option>
                    <option value="Plumb">Plumb — Engineer</option>
                    <option value="Level">Level — Builder / GC</option>
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">City</span>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="San Diego"
                    className="w-full border border-paper/20 bg-slate-deep px-3 py-2.5 text-paper outline-none transition focus:border-terracotta"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Your name</span>
                  <input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full border border-paper/20 bg-slate-deep px-3 py-2.5 outline-none transition focus:border-terracotta"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">California license</span>
                  <div className="grid grid-cols-[5.5rem_1fr] gap-2">
                    <select
                      value={licenseType}
                      onChange={(e) => setLicenseType(e.target.value)}
                      className="border border-paper/20 bg-slate-deep px-2 py-2.5 text-paper outline-none transition focus:border-terracotta"
                    >
                      <option value="AIA">AIA</option>
                      <option value="PE">PE</option>
                      <option value="CSLB">CSLB</option>
                    </select>
                    <input
                      required
                      value={license}
                      onChange={(e) => setLicense(e.target.value)}
                      placeholder="License number"
                      className="w-full border border-paper/20 bg-slate-deep px-3 py-2.5 outline-none transition focus:border-terracotta"
                    />
                  </div>
                </label>
              </div>

              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">Website URL</span>
                <input
                  required
                  type="url"
                  placeholder="https://"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full border border-paper/20 bg-slate-deep px-3 py-2.5 outline-none transition focus:border-terracotta"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Work email</span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-paper/20 bg-slate-deep px-3 py-2.5 outline-none transition focus:border-terracotta"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1.5 block font-medium">Phone</span>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-paper/20 bg-slate-deep px-3 py-2.5 outline-none transition focus:border-terracotta"
                  />
                </label>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-medium">CAD / BIM tools</legend>
                <div className="flex flex-wrap gap-2">
                  {TECH_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggle(techStack, option, setTechStack)}
                      className={`border px-2.5 py-1 text-xs font-medium transition ${
                        techStack.includes(option)
                          ? 'border-terracotta bg-terracotta/20 text-terracotta-soft'
                          : 'border-paper/20 text-paper/70'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-2 text-sm font-medium">San Diego overlay experience</legend>
                <div className="flex flex-wrap gap-2">
                  {ZONE_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggle(zoneTags, option, setZoneTags)}
                      className={`border px-2.5 py-1 text-xs font-medium transition ${
                        zoneTags.includes(option)
                          ? 'border-sage bg-sage/20 text-sage-soft'
                          : 'border-paper/20 text-paper/70'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">Preferred local collaborators</span>
                <input
                  value={collaborators}
                  onChange={(e) => setCollaborators(e.target.value)}
                  placeholder="Firms you already build with"
                  className="w-full border border-paper/20 bg-slate-deep px-3 py-2.5 outline-none transition focus:border-terracotta"
                />
              </label>

              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">Notes</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full resize-y border border-paper/20 bg-slate-deep px-3 py-2.5 outline-none transition focus:border-terracotta"
                />
              </label>

              {status.type === 'error' ? (
                <p className="border border-terracotta/40 bg-terracotta/15 px-3 py-2 text-sm text-terracotta-soft">
                  {status.message}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={status.type === 'submitting'}
                className="w-full bg-terracotta px-5 py-3 text-sm font-semibold text-paper transition hover:bg-terracotta-deep disabled:opacity-60"
              >
                {status.type === 'submitting'
                  ? 'Submitting…'
                  : 'Submit application for verification →'}
              </button>
            </form>
          )}
        </div>
      </section>
    </PageShell>
  )
}
