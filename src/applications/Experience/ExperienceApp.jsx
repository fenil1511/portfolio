import { ArrowRight, Award, Briefcase, Calendar, CheckCircle2, Wrench } from 'lucide-react'
import { ALL_SKILLS, EXPERIENCE } from '../../data/portfolioData'

export function ExperienceApp({ onOpenApp }) {
  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-hidden text-[#F1F5F9]"
      onClick={(event) => event.stopPropagation()}
    >
      {/* Scrollable main content constrained cleanly when maximized */}
      <div className="window-content min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-7 sm:py-6">
        <div className="mx-auto w-full max-w-4xl space-y-5">
          <header className="flex items-start gap-4 border-b border-white/10 pb-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#171C2B] text-[#38BDF8] shadow-md">
              <Briefcase className="h-5.5 w-5.5" strokeWidth={1.85} />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#F1F5F9]">
                {EXPERIENCE.heading}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#CBD5E1]">{EXPERIENCE.summary}</p>
            </div>
          </header>

          {/* Internship cards */}
          <div className="space-y-4">
            {EXPERIENCE.roles.map((role) => (
              <article
                key={role.id}
                className="surface-card surface-card-hover rounded-2xl p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[15.5px] font-semibold tracking-tight text-[#F1F5F9] sm:text-base">
                      {role.company ? `${role.title}, ${role.company}` : role.title}
                    </h3>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-[#CBD5E1]">
                      <Calendar className="h-3.5 w-3.5 text-[#38BDF8]" />
                      <span>{role.period}</span>
                    </p>
                  </div>

                  {role.certificateId && (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        onOpenApp('certificates', 'desktop-certificates', {
                          certificateId: role.certificateId,
                        })
                      }}
                      className="btn-primary inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-0"
                    >
                      <Award className="h-3.5 w-3.5 text-amber-300" />
                      <span>View Certificate</span>
                    </button>
                  )}
                </div>

                <ul className="mt-4 space-y-2">
                  {role.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-[#CBD5E1] sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <section className="surface-card rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              <Wrench className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Technical Skills &amp; Tools</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {ALL_SKILLS.map((skill) => (
                <span
                  key={skill}
                  className="chip-neutral rounded-full px-3 py-1 text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Pinned footer bar — always visible in both windowed and maximized states */}
      <footer className="shrink-0 border-t border-white/10 bg-[#121622]/85 px-4 py-2.5 backdrop-blur-xl sm:px-7 sm:py-3">
        <div className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:gap-2.5">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onOpenApp('skills', 'dock-skills')
            }}
            className="btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-0"
          >
            <span>View Skills</span>
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onOpenApp('projects', 'dock-projects')
            }}
            className="btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-0"
          >
            <span>Open Projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </footer>
    </div>
  )
}
