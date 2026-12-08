import { useMemo, useState } from 'react'
import { Link } from '../lib/router'
import { PageShell } from '../components/PageShell'
import { UtilityHero } from '../components/UtilityHero'
import type { HandoffSlotId } from '../lib/directory'

type AgencyId = 'dsd' | 'pds' | 'dehq' | 'coastal' | 'wui'

const AGENCIES: { id: AgencyId; label: string; hint: string }[] = [
  {
    id: 'dsd',
    label: 'City of San Diego DSD',
    hint: 'City Development Services counter',
  },
  {
    id: 'pds',
    label: 'County of San Diego PDS',
    hint: 'Unincorporated county intake',
  },
  {
    id: 'dehq',
    label: 'DEHQ (septic / well)',
    hint: 'Onsite wastewater before foundation',
  },
  {
    id: 'coastal',
    label: 'Coastal Commission',
    hint: 'Coastal Zone permit or exemption',
  },
  {
    id: 'wui',
    label: 'CalFire / WUI',
    hint: 'Fire hazard severity and fuel modification',
  },
]

type CheckItem = {
  id: string
  text: string
  agencies?: AgencyId[]
}

type Phase = {
  step: string
  title: string
  summary: string
  items: CheckItem[]
  actions: { slot: HandoffSlotId; label: string; when?: AgencyId[] }[]
}

const PHASES: Phase[] = [
  {
    step: '01',
    title: 'Site survey & geotech / septic OWTS',
    summary: 'Know the ground, the utilities, and whether wastewater is a building-permit problem.',
    items: [
      { id: 'survey', text: 'Boundary and topographic survey tied to the proposed footprint' },
      { id: 'utils', text: 'Sewer, water, and dry-utility locate before the plot plan locks' },
      {
        id: 'geotech',
        text: 'Soils or geologic report when the site is sloped, coastal, or has poor bearing',
      },
      {
        id: 'owts',
        text: 'DEHQ percolation and OWTS design before the foundation, when there is no sewer',
        agencies: ['pds', 'dehq'],
      },
      {
        id: 'well',
        text: 'Well or water-service clearance if the parcel is not on a public main',
        agencies: ['dehq', 'pds'],
      },
      {
        id: 'fire-access',
        text: 'Fire access, hydrant distance, and fuel-modification limits on the survey',
        agencies: ['wui'],
      },
    ],
    actions: [
      { slot: 'plumb_geotech', label: 'Add geotech' },
      { slot: 'plumb_dehq_owts', label: 'Add DEHQ OWTS', when: ['pds', 'dehq'] },
      { slot: 'plumb_civil_grading', label: 'Add civil / survey' },
    ],
  },
  {
    step: '02',
    title: 'Architectural & Title 24',
    summary: 'The background the rest of the set coordinates to, including energy.',
    items: [
      { id: 'arch', text: 'Floor plans, elevations, and a scaled plot plan' },
      { id: 't24', text: 'Title 24 energy report matched to the climate zone and envelope' },
      {
        id: 'cdp',
        text: 'Coastal exhibits or a documented exemption before design is called final',
        agencies: ['coastal'],
      },
      {
        id: 'city-adu',
        text: 'City DSD ADU worksheet and parking/setback notes on the plot plan',
        agencies: ['dsd'],
      },
      {
        id: 'county-adu',
        text: 'County PDS plot-plan and grading notes, including standard-plan site adaptation',
        agencies: ['pds'],
      },
    ],
    actions: [{ slot: 'build_architect', label: 'Add architect' }],
  },
  {
    step: '03',
    title: 'Structural calcs',
    summary: 'Site-specific structure, even when the floor plan came from a pre-approved set.',
    items: [
      { id: 'calcs', text: 'Foundation and lateral calcs by a California PE, coordinated to the survey' },
      { id: 'load', text: 'Existing-structure load path when the project is a conversion or addition' },
      {
        id: 'fire-const',
        text: 'Ignition-resistant construction notes coordinated with the calc set',
        agencies: ['wui'],
      },
      {
        id: 'bluff',
        text: 'Coastal bluff or setback constraints reflected in the foundation design',
        agencies: ['coastal'],
      },
    ],
    actions: [{ slot: 'plumb_structural', label: 'Add structural' }],
  },
  {
    step: '04',
    title: 'Plan check submittal',
    summary: 'One coordinated package, with the agency letters that counter will ask for first.',
    items: [
      { id: 'set', text: 'Coordinated PDF set: architecture, Title 24, structural, and plot plan' },
      {
        id: 'dsd-in',
        text: 'City DSD submittal checklist and the correct ADU intake path',
        agencies: ['dsd'],
      },
      {
        id: 'pds-in',
        text: 'County PDS intake, including grading when the site is not flat',
        agencies: ['pds'],
      },
      {
        id: 'dehq-letter',
        text: 'DEHQ OWTS clearance in the package before foundation approval',
        agencies: ['dehq', 'pds'],
      },
      {
        id: 'coastal-in',
        text: 'Coastal development permit, or the exemption, filed with the building set',
        agencies: ['coastal'],
      },
      {
        id: 'fire-sign',
        text: 'CalFire or local fire-district sign-off for WUI construction and defensible space',
        agencies: ['wui'],
      },
    ],
    actions: [
      { slot: 'build_architect', label: 'Add the coordinating architect' },
      { slot: 'level_gc', label: 'Add the builder' },
    ],
  },
]

function visibleItems(phase: Phase, selected: AgencyId[]): CheckItem[] {
  return phase.items.filter(
    (item) => !item.agencies || item.agencies.some((agency) => selected.includes(agency)),
  )
}

function visibleActions(phase: Phase, selected: AgencyId[]) {
  return phase.actions.filter(
    (action) => !action.when || action.when.some((agency) => selected.includes(agency)),
  )
}

export function PermitCheatSheetPage() {
  const [selected, setSelected] = useState<AgencyId[]>(['dsd'])
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  const phases = useMemo(
    () =>
      PHASES.map((phase) => ({
        ...phase,
        items: visibleItems(phase, selected),
        actions: visibleActions(phase, selected),
      })),
    [selected],
  )

  function toggleAgency(id: AgencyId) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  function toggleItem(id: string) {
    setChecked((current) => ({ ...current, [id]: !current[id] }))
  }

  return (
    <PageShell>
      <UtilityHero
        eyebrow="San Diego AECO · Plan-check sequence"
        title="San Diego Permit Cheat Sheet"
        lede="Pick the agencies on the parcel. The checklist below keeps site, architecture, structure, and submittal in order — and drops the matching discipline onto the handoff packet."
        actions={
          <Link
            to="/handoff"
            className="bg-slate px-5 py-3 text-sm font-semibold text-paper transition hover:bg-slate-deep"
          >
            Open handoff tools
          </Link>
        }
      />

      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#f3eee6_0%,#f0ebe3_42%,#e7ece8_100%)]" />
          <div className="drafting-grid absolute inset-0 opacity-40" />
        </div>
        <div className="relative mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-14">
          <p className="font-mono text-[0.7rem] tracking-[0.22em] text-slate-soft uppercase">
            Agencies on this parcel
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-slate-deep">
            Turn on every counter that applies
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {AGENCIES.map((agency) => {
              const on = selected.includes(agency.id)
              return (
                <li key={agency.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleAgency(agency.id)}
                    className={`h-full w-full border px-4 py-3 text-left transition ${
                      on
                        ? 'border-terracotta bg-white/80'
                        : 'border-slate/15 bg-white/45 hover:border-slate/30'
                    }`}
                  >
                    <span className="block text-sm font-semibold text-slate-deep">
                      {on ? '✓ ' : ''}
                      {agency.label}
                    </span>
                    <span className="mt-1 block text-xs text-slate-soft">{agency.hint}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <ol className="mt-12 space-y-6">
            {phases.map((phase) => (
              <li
                key={phase.step}
                className="border border-slate/15 bg-white/75 px-5 py-6 sm:px-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[0.68rem] tracking-[0.18em] text-terracotta uppercase">
                      {phase.step}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-slate-deep">
                      {phase.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm text-slate-mid">{phase.summary}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {phase.actions.map((action) => (
                      <Link
                        key={`${phase.step}-${action.slot}-${action.label}`}
                        to={`/handoff?slot=${action.slot}`}
                        className="border border-slate/25 px-3 py-2 text-sm font-semibold text-slate transition hover:border-terracotta hover:text-terracotta"
                      >
                        {action.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <ul className="mt-5 space-y-2">
                  {phase.items.map((item) => {
                    const on = Boolean(checked[item.id])
                    return (
                      <li key={item.id}>
                        <label className="flex cursor-pointer items-start gap-3 border border-slate/10 bg-paper/60 px-3 py-2.5 text-sm text-slate-deep">
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => toggleItem(item.id)}
                            className="mt-1 accent-terracotta"
                          />
                          <span className={on ? 'text-slate-soft line-through' : ''}>
                            {item.text}
                          </span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-3xl text-xs leading-relaxed text-slate-soft">
            Screening sequence for a first handoff, not a substitute for the current
            counter checklist. Confirm Coastal Zone, fire hazard, and sewer status on the
            parcel before you treat a box as done.
          </p>
        </div>
      </section>
    </PageShell>
  )
}
