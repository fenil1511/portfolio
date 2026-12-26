import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Copy, ExternalLink, FolderGit2, ShieldAlert } from 'lucide-react'
import { GitHubIcon } from './GitHubIcon'
import { PROFILE, PROJECTS, SOCIAL_LINKS } from '../../data/portfolioData'

export function GitHubApp({ onOpenApp }) {
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)
  const { handle, url } = SOCIAL_LINKS.github

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyUrl = async (event) => {
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      className="flex h-full flex-col gap-5 p-6 text-slate-100 sm:p-7"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.04] p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-[#0d1117] text-white shadow-lg">
            <GitHubIcon className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-white">{PROFILE.name}</h2>
            <p className="text-xs font-medium text-slate-300">{handle}</p>
            <p className="mt-1 break-all font-mono text-[11.5px] text-slate-400">{url}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                <span className="text-emerald-200">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy URL</span>
              </>
            )}
          </button>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/18 bg-white/[0.12] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/[0.2]"
          >
            <span>Open GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-black/25 px-3.5 py-2.5 text-xs text-slate-400">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span>
          GitHub blocks direct iframe embedding for security. You can explore your projects inside
          the desktop below or click Open GitHub to visit the external profile.
        </span>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <FolderGit2 className="h-3.5 w-3.5 text-slate-300" />
            <span>Featured Portfolio Projects</span>
          </div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onOpenApp('projects', 'dock-projects')
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200"
          >
            <span>Projects folder</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onOpenApp(`project-${project.id}`, `project-card-${project.id}`)
              }}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.025] p-4 text-left transition-colors hover:border-white/20 hover:bg-white/[0.05]"
            >
              <div>
                <h3 className="text-sm font-semibold text-white">{project.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {project.shortSummary}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/[0.08] bg-black/25 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-2.5 text-[11.5px] text-slate-300">
                <span>{project.type}</span>
                <span className="font-medium text-white/90">View details</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
