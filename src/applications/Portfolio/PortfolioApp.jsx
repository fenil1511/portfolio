import { ArrowUpRight, Award, Briefcase, Compass, Layers } from 'lucide-react'
import { PROFILE, PROJECTS, TECHNICAL_HIGHLIGHTS } from '../../data/portfolioData'

export function PortfolioApp({ onOpenApp }) {
  return (
    <div className="flex h-full flex-col gap-6 p-6 text-slate-100 sm:p-7">
      <div className="rounded-2xl border border-white/12 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sky-300/90">
              <Briefcase className="h-3.5 w-3.5" />
              <span>Portfolio Overview</span>
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
              {PROFILE.name} &mdash; {PROFILE.role}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              A concise overview of my analytical capabilities, project areas, and ongoing journey
              into data analytics.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenApp('projects', 'dock-projects')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.1] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.18]"
            >
              <span>Open Projects</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onOpenApp('resume', 'dock-resume')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.1] hover:text-white"
            >
              <span>Resume</span>
            </button>
          </div>
        </div>
      </div>

      {/* Technical Highlights */}
      <section>
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Layers className="h-3.5 w-3.5 text-teal-300" />
          <span>Technical Highlights</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {TECHNICAL_HIGHLIGHTS.map((highlight) => (
            <div
              key={highlight.title}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
            >
              <h3 className="text-sm font-semibold text-white">{highlight.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                {highlight.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {highlight.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-white/10 bg-black/25 px-2 py-0.5 text-[11px] font-medium text-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Featured Work Index (links to Projects without duplicating cards) */}
        <section className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Featured Work Index
            </h3>
            <button
              type="button"
              onClick={() => onOpenApp('projects', 'dock-projects')}
              className="text-xs font-medium text-sky-300 hover:text-sky-200"
            >
              View full details
            </button>
          </div>
          <ul className="mt-3 divide-y divide-white/[0.07]">
            {PROJECTS.map((project) => (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onOpenApp(`project-${project.id}`, `project-card-${project.id}`)
                  }}
                  className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-white"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-100">{project.title}</div>
                    <div className="text-[11.5px] text-slate-400">{project.type}</div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Career Journey & Achievements */}
        <div className="flex flex-col gap-4">
          <section className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Compass className="h-3.5 w-3.5 text-indigo-300" />
              <span>Career Journey</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              {PROFILE.careerNote}
            </p>
          </section>

          <section className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Award className="h-3.5 w-3.5 text-amber-300" />
                <span>Achievements &amp; Certifications</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenApp('certificates', 'desktop-certificates')}
                className="text-xs font-medium text-sky-300 hover:text-sky-200"
              >
                Open folder
              </button>
            </div>
            <p className="mt-2.5 text-sm text-slate-400">
              No verified achievements or certifications have been published yet.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
