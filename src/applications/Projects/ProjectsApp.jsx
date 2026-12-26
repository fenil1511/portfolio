import { useMemo, useState } from 'react'
import { ArrowUpRight, ExternalLink, FolderKanban } from 'lucide-react'
import { GitHubIcon } from '../GitHub/GitHubIcon'
import { PROJECTS, SOCIAL_LINKS } from '../../data/portfolioData'

const FILTERS = ['All', 'Power BI', 'Python Data Cleaning']

export function ProjectsApp({ onOpenApp }) {
  const [filter, setFilter] = useState('All')

  const filteredProjects = useMemo(() => {
    if (filter === 'All') return PROJECTS
    return PROJECTS.filter((project) => project.type === filter)
  }, [filter])

  const handleOpenProject = (event, projectId) => {
    event.stopPropagation()
    onOpenApp(`project-${projectId}`, `project-card-${projectId}`)
  }

  return (
    <div
      className="window-content h-full min-h-0 overflow-x-hidden overflow-y-auto px-4 pt-4 pb-6 text-[#F1F5F9] sm:px-7 sm:pt-7 sm:pb-24"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="max-w-6xl mx-auto w-full space-y-4 sm:space-y-5">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#F1F5F9] sm:text-xl">
              Data Analytics Projects
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1] sm:text-sm">
              Python data cleaning workflows and interactive Power BI dashboards.
            </p>
          </div>

          <div className="no-scrollbar flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-xl border border-white/10 bg-[#121622]/75 p-1 sm:flex-wrap">
            {FILTERS.map((item) => {
              const active = filter === item
              return (
                <button
                  key={item}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    setFilter(item)
                  }}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-0 ${
                    active
                      ? 'border-[#38BDF8]/35 bg-[#38BDF8]/16 text-[#F1F5F9]'
                      : 'border-transparent text-[#CBD5E1] hover:bg-white/[0.06] hover:text-[#F1F5F9]'
                  }`}
                >
                  {item}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-2">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              data-launch-origin={`project-card-${project.id}`}
              className="surface-card surface-card-hover group flex h-full flex-col justify-between rounded-2xl p-5"
            >
              <div className="w-full">
                {/* Renders only when a genuine screenshot asset is provided */}
                {project.previewImage && (
                  <div className="mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#090B10]">
                    <img
                      src={project.previewImage}
                      alt={`${project.title} preview`}
                      className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    />
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#121622] text-[#38BDF8]">
                    <FolderKanban className="h-4.5 w-4.5" strokeWidth={1.85} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-md border border-white/10 bg-[#121622]/80 px-2 py-0.5 text-[11px] font-medium text-[#CBD5E1]">
                      {project.categoryLabel ?? project.type}
                    </span>
                    <h3 className="mt-1.5 text-[15.5px] font-semibold leading-snug text-[#F1F5F9]">
                      {project.title}
                    </h3>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                  {project.shortSummary}
                </p>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="chip-neutral rounded-full px-2.5 py-0.5 text-[11.5px] font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
                <button
                  type="button"
                  onClick={(event) => handleOpenProject(event, project.id)}
                  className="btn-primary inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium sm:min-h-[32px] sm:flex-none"
                >
                  <span>View Details</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="btn-secondary inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium sm:min-h-[32px] sm:flex-none"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>View on GitHub</span>
                  </a>
                ) : (
                  <span className="text-xs text-[#94A3B8]">Repository link not added</span>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* GitHub profile CTA section */}
        <section className="surface-card flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#090B10] text-[#F1F5F9] shadow-md">
              <GitHubIcon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold tracking-tight text-[#F1F5F9]">
                Want to Explore More?
              </h3>
              <p className="mt-1 text-sm text-[#CBD5E1]">
                Explore more of my projects, experiments, and data analytics work on GitHub.
              </p>
            </div>
          </div>

          <a
            href={SOCIAL_LINKS.github.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="btn-primary inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium"
          >
            <span>View More on GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>
      </div>
    </div>
  )
}
