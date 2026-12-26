import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Copy, ExternalLink, GraduationCap, ShieldAlert } from 'lucide-react'
import { LinkedInIcon } from '../../components/Icons/SocialIcons'
import { ALL_SKILLS, EDUCATION, PROFILE, SOCIAL_LINKS } from '../../data/portfolioData'

export function LinkedInApp({ onOpenApp }) {
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)
  const { handle, url } = SOCIAL_LINKS.linkedin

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
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0A66C2] text-white shadow-lg ring-1 ring-white/20">
            <LinkedInIcon className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-white">{PROFILE.name}</h2>
            <p className="text-xs font-medium text-sky-300/90">{PROFILE.role}</p>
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
                <span>Copy Link</span>
              </>
            )}
          </button>

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A66C2] px-3.5 py-2 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#0b73db]"
          >
            <span>Open LinkedIn</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-black/25 px-3.5 py-2.5 text-xs text-slate-400">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span>
          LinkedIn prevents direct iframe embedding for privacy and security. Profile handle:{' '}
          <span className="font-mono text-slate-300">{handle}</span>. Click Open LinkedIn to view
          the external profile.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Headline Summary
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">{PROFILE.summary}</p>
        </section>

        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <GraduationCap className="h-3.5 w-3.5 text-sky-300" />
            <span>Education</span>
          </div>
          {EDUCATION.map((entry) => (
            <div key={entry.id} className="mt-2">
              <div className="text-sm font-semibold text-white">{entry.institution}</div>
              <div className="mt-0.5 text-xs text-slate-300">{entry.degree}</div>
            </div>
          ))}
        </section>
      </div>

      <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Core Skills
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {ALL_SKILLS.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-white/10 bg-black/25 px-3 py-1 text-xs font-medium text-slate-200"
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      <div className="mt-auto flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onOpenApp('experience', 'desktop-experience')
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.1] hover:text-white"
        >
          <span>View Experience</span>
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onOpenApp('projects', 'dock-projects')
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.09] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.16]"
        >
          <span>Explore Projects</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
