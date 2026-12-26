import { ArrowLeft, CheckCircle2, ExternalLink, FileOutput, FolderKanban, Layers } from 'lucide-react'
import { GitHubIcon } from '../GitHub/GitHubIcon'

export function ProjectDetailApp({ app, onOpenApp }) {
  const project = app?.project
  if (!project) return null

  return (
    <div
      className="window-content h-full min-h-0 overflow-x-hidden overflow-y-auto px-4 pt-4 pb-24 text-[#F1F5F9] sm:px-7 sm:pt-6"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onOpenApp('projects', 'dock-projects')
            }}
            className="btn-secondary inline-flex min-h-[38px] shrink-0 self-start items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium sm:order-2 sm:min-h-0 sm:self-auto"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Projects</span>
          </button>

          <div className="flex w-full min-w-0 flex-col gap-2.5 sm:order-1 sm:flex-1 sm:flex-row sm:items-start sm:gap-3.5">
            <div className="flex min-w-0 flex-wrap items-center gap-2 sm:contents">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C2B] text-[#38BDF8] sm:mt-0.5 sm:h-11 sm:w-11">
                <FolderKanban className="h-5 w-5" strokeWidth={1.85} />
              </div>

              <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:hidden">
                <span className="inline-block whitespace-nowrap rounded-md border border-white/10 bg-[#171C2B] px-2.5 py-0.5 text-[11px] font-medium text-[#CBD5E1]">
                  {project.categoryLabel ?? project.type}
                </span>
                {project.status && (
                  <span className="inline-block whitespace-nowrap rounded-md border border-white/[0.08] bg-[#121622]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#94A3B8]">
                    {project.status}
                  </span>
                )}
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="hidden flex-wrap items-center gap-2 sm:flex">
                <span className="inline-block whitespace-nowrap rounded-md border border-white/10 bg-[#171C2B] px-2.5 py-0.5 text-[11px] font-medium text-[#CBD5E1]">
                  {project.categoryLabel ?? project.type}
                </span>
                {project.status && (
                  <span className="inline-block whitespace-nowrap rounded-md border border-white/[0.08] bg-[#121622]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#94A3B8]">
                    {project.status}
                  </span>
                )}
              </div>
              <h2 className="w-full text-lg font-semibold leading-snug tracking-tight text-[#F1F5F9] sm:mt-2 sm:text-xl">
                {project.title}
              </h2>
            </div>
          </div>
        </div>

        <section className="surface-card rounded-xl p-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            Project Overview
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
            {project.shortSummary}
          </p>
        </section>

        {/* Renders only when a genuine screenshot asset is provided */}
        {project.previewImage && (
          <section className="overflow-hidden rounded-xl border border-white/10 bg-[#090B10] p-2">
            <img
              src={project.previewImage}
              alt={`${project.title} dashboard preview`}
              className="mx-auto max-h-[340px] w-full rounded-lg object-contain"
            />
          </section>
        )}

        {/* Key metrics grid with tabular-nums for clean alignment */}
        {project.metrics?.length > 0 && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {project.metrics.map((metric) => (
              <div
                key={metric.label}
                className="surface-card rounded-xl border-t-2 border-t-[#38BDF8]/55 px-3.5 py-3"
              >
                <div className="text-[11px] font-medium text-[#94A3B8]">{metric.label}</div>
                <div className="mt-1 text-base font-semibold tracking-tight tabular-nums text-[#F1F5F9]">
                  {metric.value}
                </div>
              </div>
            ))}
          </section>
        )}

        <section className="surface-card rounded-xl p-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            Tools &amp; Technologies
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="chip-neutral rounded-full px-3 py-1 text-xs font-medium"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {project.dashboardPages?.length > 0 && (
          <section className="surface-card rounded-xl p-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              <Layers className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Dashboard Pages</span>
            </div>
            <ol className="mt-2.5 space-y-1.5 text-sm text-[#CBD5E1]">
              {project.dashboardPages.map((page, index) => (
                <li key={page} className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#121622] font-mono text-[11px] font-semibold tabular-nums text-[#38BDF8]">
                    {index + 1}
                  </span>
                  <span>{page}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="surface-card rounded-xl p-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            {project.detailsHeading ?? 'Key Highlights'}
          </h3>
          <ul className="mt-3 space-y-2">
            {project.findings.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-[#CBD5E1]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {project.output && (
          <section className="badge-completed flex flex-wrap items-center gap-2.5 rounded-xl px-4 py-3 text-xs">
            <FileOutput className="h-4 w-4 shrink-0 text-emerald-300" />
            <span className="font-semibold uppercase tracking-wider text-emerald-200/90">Output:</span>
            <span className="font-mono text-emerald-100">{project.output}</span>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="btn-primary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-4 py-2 font-medium sm:min-h-[36px]"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>View on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span className="text-[#94A3B8]">Repository link not added yet</span>
          )}

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onOpenApp('projects', 'dock-projects')
            }}
            className="font-medium text-[#CBD5E1] transition-colors hover:text-[#F1F5F9]"
          >
            Back to Projects folder
          </button>
        </div>
      </div>
    </div>
  )
}
