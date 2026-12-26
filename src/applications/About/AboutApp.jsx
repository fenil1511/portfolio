import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import {
  ArrowRight,
  Award,
  Briefcase,
  Compass,
  Database,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import { PROFILE, PROJECTS } from '../../data/portfolioData'

const ROLE_SUBTITLE = 'Data Analyst | SQL, Python, Power BI & Excel'

const BIO_COPY =
  'M.Sc. IT student at AURO University in Surat focused on turning messy datasets into clear KPIs and decision-ready dashboards. Experienced with SQL, Python (pandas), and Power BI across Netflix, Zomato, and Uber datasets (8K–200K+ records), backed by internship work at Karon Infotech and a React.js front-end foundation.'

const CURRENT_FOCUS_COPY =
  'Targeting entry-level Data Analyst and Business Analyst roles while shipping SQL + DAX case studies and refining data-storytelling workflows.'

const TOOLKIT_ITEMS = [
  { name: 'PostgreSQL', primary: false },
  { name: 'MySQL', primary: false },
  { name: 'SQL', primary: true },
  { name: 'Python', primary: true },
  { name: 'pandas', primary: true },
  { name: 'Power BI', primary: true },
  { name: 'DAX', primary: false },
  { name: 'Power Query', primary: false },
  { name: 'Excel', primary: true },
  { name: 'REST APIs', primary: false },
  { name: 'React.js', primary: false },
]

const HIGHLIGHTS = [
  {
    id: 'internship',
    title: 'Karon Infotech Intern',
    subtitle: 'January 2024 – July 2024 · 6 months',
    icon: Briefcase,
    accentClass: 'text-[#38BDF8]',
    titleClass: 'text-[#F1F5F9]',
  },
  {
    id: 'simulations',
    title: 'Deloitte & Tata Forage',
    subtitle: 'Job Simulation Experience',
    icon: Award,
    accentClass: 'text-emerald-300',
    titleClass: 'text-[#F1F5F9]',
  },
  {
    id: 'hackathon',
    title: '2nd Place',
    subtitle: 'College Hackathon Winner',
    icon: Trophy,
    accentClass: 'text-amber-300',
    titleClass: 'text-[#F1F5F9]',
  },
]

export function AboutApp({ onOpenApp }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.from('.about-section', {
        y: 10,
        opacity: 0,
        duration: 0.28,
        stagger: 0.05,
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
      {/* Internally scrollable content body constrained cleanly to max-w-4xl */}
      <div className="window-content min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 pb-8 sm:px-9 sm:py-7">
        <div className="mx-auto w-full max-w-4xl space-y-6">
          {/* Header & biography */}
          <header className="about-section flex flex-col gap-2 border-b border-white/10 pb-5">
            <h2 className="text-2xl font-semibold tracking-tight text-[#F1F5F9] sm:text-[26px]">
              {PROFILE.name}
            </h2>
            <p className="text-sm font-semibold tracking-wide text-[#38BDF8] sm:text-[15px]">
              {ROLE_SUBTITLE}
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#CBD5E1]">
              {BIO_COPY}
            </p>
          </header>

          {/* Current Focus & Analytical Workflow */}
          <div className="about-section grid grid-cols-1 gap-4 @lg:grid-cols-2">
            <section className="surface-card rounded-xl p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                <Target className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                <span>Current Focus</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                {CURRENT_FOCUS_COPY}
              </p>
            </section>

            <section className="surface-card rounded-xl p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                <span>Analytical Workflow</span>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-[#CBD5E1]">
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                  <span>Clean and standardize raw datasets</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]/70" />
                  <span>Explore distributions and key patterns</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]/45" />
                  <span>Present insights through clear visuals</span>
                </li>
              </ul>
            </section>
          </div>

          {/* Confirmed Toolkit — uniform neutral slate chips */}
          <section className="about-section surface-card rounded-xl p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              <Database className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
              <span>Confirmed Toolkit</span>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {TOOLKIT_ITEMS.map((item) => (
                <span
                  key={item.name}
                  className="chip-neutral rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors"
                >
                  {item.name}
                </span>
              ))}
            </div>
          </section>

          {/* Highlights & Credentials proof strip */}
          <section className="about-section">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              <Award className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>Highlights &amp; Credentials</span>
            </div>
            <div className="grid grid-cols-1 gap-3.5 @sm:grid-cols-3">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.id}
                    className="surface-card surface-card-hover flex flex-col gap-1.5 rounded-xl px-4 py-3.5"
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${item.accentClass}`} strokeWidth={1.85} />
                    <div className={`mt-1 text-[12.5px] font-semibold leading-snug tabular-nums ${item.titleClass}`}>
                      {item.title}
                    </div>
                    <div className="text-[11.5px] leading-snug tabular-nums text-[#CBD5E1]">
                      {item.subtitle}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Pinned footer bar — always visible in windowed and maximized modes */}
      <footer className="shrink-0 border-t border-white/10 bg-[#121622]/85 px-5 py-3 backdrop-blur-xl sm:px-9 sm:py-3.5">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <div className="flex items-center gap-2 text-xs font-medium tabular-nums text-[#CBD5E1]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
            <span>
              {PROJECTS.length} documented analytics {PROJECTS.length === 1 ? 'project' : 'projects'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => onOpenApp('projects', 'dock-projects')}
              className="btn-primary col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:col-span-1 sm:min-h-[34px]"
            >
              <span>Explore Projects</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenApp('skills', 'dock-skills')}
              className="btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-[34px]"
            >
              <span>View Skills</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenApp('contact', 'dock-contact')}
              className="btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-[34px]"
            >
              <span>Get in Touch</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
