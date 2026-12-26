import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowRight, Calendar, CheckCircle2, MapPin } from 'lucide-react'
import auroCrest from '../../assets/education/auro_crest.png'
import bmuCrest from '../../assets/education/bmu_crest.png'

const EDUCATION_TIMELINE = [
  {
    id: 'auro-university-msc-it',
    university: 'AURO University',
    degree: 'Master of Science in Information Technology (M.Sc. IT)',
    duration: '2025 – 2027',
    location: 'Surat, Gujarat, India',
    status: 'Currently Pursuing',
    isCurrent: true,
    logo: auroCrest,
    logoAlt: 'AURO University official crest',
    highlights: ['Data Analytics', 'Python Programming', 'SQL & Database Concepts'],
  },
  {
    id: 'bmu-bca',
    university: 'Bhagwan Mahavir University',
    degree: 'Bachelor of Computer Applications (BCA)',
    duration: '2022 – 2025',
    location: 'Surat, Gujarat, India',
    status: 'Completed',
    isCurrent: false,
    logo: bmuCrest,
    logoAlt: 'Bhagwan Mahavir University official crest',
    highlights: ['Database Management Systems', 'Python Programming', 'Web Development'],
  },
]

export function EducationApp({ onOpenApp }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.from('.edu-item', {
        y: 12,
        opacity: 0,
        duration: 0.32,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={containerRef}
      className="flex h-full min-h-0 flex-col overflow-hidden text-[#F1F5F9]"
      onClick={(event) => event.stopPropagation()}
    >
      {/* Scrollable body constrained to max-w-4xl when maximized */}
      <div className="window-content min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 sm:px-7 sm:py-5">
        <div className="mx-auto w-full max-w-4xl space-y-4">
          <header className="border-b border-white/10 pb-3">
            <h2 className="text-xl font-semibold tracking-tight text-[#F1F5F9]">Education</h2>
            <p className="mt-0.5 text-sm text-[#CBD5E1]">
              Academic background and degree progression.
            </p>
          </header>

          <div className="flex flex-col">
            {EDUCATION_TIMELINE.map((item, index) => {
              const isFirst = index === 0
              const isLast = index === EDUCATION_TIMELINE.length - 1

              return (
                <div
                  key={item.id}
                  className="edu-item grid grid-cols-[16px_1fr] items-stretch gap-2.5 sm:grid-cols-[20px_1fr] sm:gap-4"
                >
                  {/* Continuous zero-gap vertical timeline track + semantic status node */}
                  <div className="flex flex-col items-center" aria-hidden="true">
                    <div
                      className={`w-[2px] ${
                        isFirst ? 'h-9 bg-transparent' : 'h-9 bg-white/20'
                      }`}
                    />
                    <span
                      className={`h-3.5 w-3.5 shrink-0 rounded-full ${
                        item.isCurrent
                          ? 'bg-amber-400 ring-4 ring-amber-400/20'
                          : 'bg-emerald-400 ring-4 ring-emerald-400/20'
                      }`}
                    />
                    {!isLast ? (
                      <div
                        className={`w-[2px] flex-1 ${
                          item.isCurrent
                            ? 'bg-gradient-to-b from-amber-400/70 via-white/20 to-emerald-400/60'
                            : 'bg-white/20'
                        }`}
                      />
                    ) : (
                      <div className="w-[2px] flex-1 bg-transparent" />
                    )}
                  </div>

                  {/* Education card — Layer 3 surface */}
                  <article
                    className={`surface-card surface-card-hover rounded-2xl p-4 sm:p-5 ${
                      isLast ? 'mb-0' : 'mb-4'
                    } ${item.isCurrent ? 'border-amber-400/25' : ''}`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                      {/* Transparent official university crest */}
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#121622]/75 p-2">
                        <img
                          src={item.logo}
                          alt={item.logoAlt}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        {/* University/degree on left, semantic status badge top-right */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                          <div className="min-w-0">
                            <h3 className="text-base font-semibold tracking-tight text-[#F1F5F9] sm:text-[17px]">
                              {item.university}
                            </h3>
                            <p className="mt-0.5 text-sm font-medium text-[#CBD5E1]">
                              {item.degree}
                            </p>
                          </div>

                          <span
                            className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ${
                              item.isCurrent ? 'badge-progress' : 'badge-completed'
                            }`}
                          >
                            {item.isCurrent ? (
                              <>
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                                <span>{item.status}</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                                <span>{item.status}</span>
                              </>
                            )}
                          </span>
                        </div>

                        {/* Higher-contrast metadata with tabular dates */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] font-medium text-[#CBD5E1]">
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                            <span>{item.duration}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                            <span>{item.location}</span>
                          </span>
                        </div>

                        {/* Uniform neutral coursework / focus pills */}
                        {item.highlights.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-2.5">
                            {item.highlights.map((topic) => (
                              <span
                                key={topic}
                                className="chip-neutral rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Pinned compact bottom action bar */}
      <footer className="shrink-0 border-t border-white/10 bg-[#121622]/85 px-4 py-2.5 backdrop-blur-xl sm:px-7 sm:py-3">
        <div className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:gap-2.5">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onOpenApp('experience', 'desktop-experience')
            }}
            className="btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-[34px]"
          >
            <span>View Experience</span>
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onOpenApp('projects', 'dock-projects')
            }}
            className="btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-[34px]"
          >
            <span>Open Projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </footer>
    </div>
  )
}
