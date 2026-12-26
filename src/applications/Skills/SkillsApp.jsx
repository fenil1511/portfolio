import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Database, Sparkles } from 'lucide-react'
import excelLogo from '../../assets/skills/excel.svg'
import mysqlLogo from '../../assets/skills/mysql.svg'
import pandasLogo from '../../assets/skills/pandas.svg'
import pgadminLogo from '../../assets/skills/pgadmin.png'
import postgresqlLogo from '../../assets/skills/postgresql.svg'
import powerbiLogo from '../../assets/skills/powerbi.svg'
import pythonLogo from '../../assets/skills/python.svg'
import tableauLogo from '../../assets/skills/tableau.svg'

const SKILL_CATEGORIES = [
  {
    id: 'database-querying',
    step: '01',
    title: 'Database & Querying',
    accent: '#818cf8',
    borderClass: 'hover:border-indigo-400/35',
    items: [
      {
        name: 'PostgreSQL',
        logo: postgresqlLogo,
        logoAlt: 'PostgreSQL official logo',
      },
      {
        name: 'MySQL',
        logo: mysqlLogo,
        logoAlt: 'MySQL official logo',
      },
      {
        name: 'pgAdmin',
        logo: pgadminLogo,
        logoAlt: 'pgAdmin official logo',
      },
      {
        name: 'SQL Querying',
        subLabel: 'Joins · CTEs · Aggregations',
        conceptIcon: Database,
        conceptColor: 'text-indigo-300',
      },
    ],
  },
  {
    id: 'python-prep',
    step: '02',
    title: 'Python & Data Preparation',
    accent: '#38bdf8',
    borderClass: 'hover:border-sky-400/35',
    items: [
      {
        name: 'Python',
        logo: pythonLogo,
        logoAlt: 'Python official logo',
      },
      {
        name: 'pandas',
        logo: pandasLogo,
        logoAlt: 'pandas official logo',
        lightPlate: true,
      },
      {
        name: 'Microsoft Excel',
        logo: excelLogo,
        logoAlt: 'Microsoft Excel official logo',
      },
      {
        name: 'Data Cleaning',
        subLabel: 'Missing values · Duplicates · Validation',
        conceptIcon: Sparkles,
        conceptColor: 'text-sky-300',
      },
    ],
  },
  {
    id: 'data-visualization',
    step: '03',
    title: 'Data Visualization',
    accent: '#2dd4bf',
    borderClass: 'hover:border-teal-400/35',
    items: [
      {
        name: 'Power BI',
        subLabel: 'DAX · Power Query · Field Parameters',
        logo: powerbiLogo,
        logoAlt: 'Microsoft Power BI official logo',
      },
      {
        name: 'Tableau',
        logo: tableauLogo,
        logoAlt: 'Tableau official logo',
      },
    ],
  },
]

export function SkillsApp() {
  const containerRef = useRef(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.from('.skill-stage', {
        y: 12,
        opacity: 0,
        duration: 0.3,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={containerRef}
      className="@container flex h-full min-h-0 flex-col overflow-hidden text-[#F1F5F9]"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="window-content min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pt-5 pb-24 sm:px-8 sm:pt-7 sm:pb-24">
        <div className="mx-auto w-full max-w-5xl space-y-6">
          <header className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#F1F5F9]">Technical Skills</h2>
              <p className="mt-1 text-sm text-[#CBD5E1]">
                Core technologies and analytical tools across querying, preparation, and reporting.
              </p>
            </div>
            <span className="chip-neutral rounded-full px-3 py-1 text-xs font-medium tabular-nums">
              3 Categories
            </span>
          </header>

          {/* Balanced 3-column layout: 3 cols desktop, 2 cols tablet, 1 col mobile */}
          <div className="grid grid-cols-1 gap-5 @lg:grid-cols-2 @3xl:grid-cols-3">
            {SKILL_CATEGORIES.map((category) => (
              <section
                key={category.id}
                className="skill-stage surface-card surface-card-hover flex flex-col rounded-2xl p-5"
              >
                <div className="mb-4 flex items-center gap-2.5 border-b border-white/[0.08] pb-3">
                  <span className="rounded-md border border-white/10 bg-[#121622] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-[#38BDF8]">
                    {category.step}
                  </span>
                  <h3 className="text-sm font-semibold text-[#F1F5F9]">{category.title}</h3>
                </div>

                <div className="flex flex-col gap-2.5">
                  {category.items.map((skill) => {
                    const ConceptIcon = skill.conceptIcon
                    return (
                      <div
                        key={skill.name}
                        className="flex items-center gap-3.5 rounded-xl border border-white/[0.06] bg-[#121622]/65 px-3.5 py-3 transition-colors hover:border-white/14 hover:bg-[#121622]/90"
                      >
                        {skill.logo ? (
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 p-1.5 ${
                              skill.lightPlate ? 'bg-slate-100/90' : 'bg-white/[0.05]'
                            }`}
                          >
                            <img
                              src={skill.logo}
                              alt={skill.logoAlt}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-[#38BDF8]">
                            <ConceptIcon className="h-4.5 w-4.5" strokeWidth={1.85} aria-hidden="true" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="text-[13.5px] font-semibold leading-tight text-[#F1F5F9]">
                            {skill.name}
                          </div>
                          {skill.subLabel && (
                            <p className="mt-0.5 text-[11.5px] leading-snug text-[#CBD5E1]">
                              {skill.subLabel}
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
