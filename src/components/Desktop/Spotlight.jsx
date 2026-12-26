import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { CornerDownLeft, ExternalLink, FileText, FolderKanban, Mail, Search } from 'lucide-react'
import { GitHubIcon } from '../../applications/GitHub/GitHubIcon'
import { LinkedInIcon } from '../Icons/SocialIcons'
import { SOCIAL_LINKS } from '../../data/portfolioData'

const APP_SEARCH_ALIASES = {
  about: ['about me', 'bio', 'profile', 'fenil'],
  projects: ['projects', 'dashboards', 'case studies', 'work'],
  skills: ['skills', 'sql', 'python', 'power bi', 'tableau', 'excel', 'pandas', 'postgresql', 'mysql', 'pgadmin'],
  contact: ["let's connect", 'connect', 'email', 'phone', 'whatsapp', 'linkedin', 'github', 'contact'],
  resume: ['resume', 'cv', 'pdf', 'download resume'],
  experience: ['experience', 'internship', 'karon infotech', 'data analyst intern'],
  certificates: ['certificates', 'certifications', 'deloitte', 'tata', 'forage', 'karon'],
  education: ['education', 'auro', 'bhagwan mahavir', 'bmu', 'bca', 'msc it'],
}

function HighlightedText({ text, query }) {
  const trimmed = query.trim()
  if (!trimmed || !text) return text

  const tokens = trimmed
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (tokens.length === 0) return text

  const regex = new RegExp(`(${tokens.join('|')})`, 'gi')
  const parts = String(text).split(regex)

  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={idx}
        className="rounded-[3px] bg-[#38BDF8]/25 px-0.5 text-[#F1F5F9]"
      >
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

export function Spotlight({ apps, projects = [], onClose, onSelectApp }) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef(null)
  const panelRef = useRef(null)

  const searchItems = useMemo(() => {
    const items = []
    const seenKeys = new Set()

    apps.forEach((app) => {
      const key = `app:${app.id}`
      if (seenKeys.has(key)) return
      seenKeys.add(key)
      const aliases = APP_SEARCH_ALIASES[app.id] ?? []
      items.push({
        key,
        section: 'Applications',
        kind: 'App',
        id: app.id,
        title: app.id === 'contact' ? "Let's Connect" : app.title,
        subtitle: app.category,
        icon: app.icon,
        gradient: app.gradient,
        keywords: [app.title, app.dockLabel, app.category, app.subtitle, ...aliases]
          .filter(Boolean)
          .join(' ')
          .toLowerCase(),
        origin: `dock-${app.id}`,
      })
    })

    projects.forEach((project) => {
      const key = `project:${project.id}`
      if (seenKeys.has(key)) return
      seenKeys.add(key)
      const repoSlug = project.repoUrl ? project.repoUrl.split('/').pop() ?? '' : ''
      items.push({
        key,
        section: 'Projects',
        kind: 'Project',
        id: `project-${project.id}`,
        title: project.title,
        subtitle: project.categoryLabel ?? project.type,
        icon: FolderKanban,
        gradient: 'linear-gradient(145deg, #6366f1 0%, #4338ca 55%, #312e81 100%)',
        keywords: [
          project.title,
          project.type,
          project.categoryLabel,
          project.shortSummary,
          repoSlug,
          ...(project.technologies ?? []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase(),
        origin: 'dock-projects',
      })
    })

    const quickActions = [
      {
        key: 'action:resume',
        section: 'Quick Actions',
        kind: 'Action',
        id: 'resume',
        title: 'Open Resume PDF',
        subtitle: 'View & download resume',
        icon: FileText,
        gradient: 'linear-gradient(145deg, #cbd5e1 0%, #64748b 100%)',
        keywords: 'open resume cv download pdf',
        origin: 'dock-resume',
      },
      {
        key: 'action:contact',
        section: 'Quick Actions',
        kind: 'Action',
        id: 'contact',
        title: 'Navigate to Contact',
        subtitle: 'Email, phone & WhatsApp',
        icon: Mail,
        gradient: 'linear-gradient(145deg, #60a5fa 0%, #0284c7 100%)',
        keywords: 'navigate contact email message reach out',
        origin: 'dock-contact',
      },
      {
        key: 'external:github',
        section: 'Quick Actions',
        kind: 'External',
        externalUrl: SOCIAL_LINKS.github.url,
        title: 'Open GitHub Profile',
        subtitle: SOCIAL_LINKS.github.handle,
        icon: GitHubIcon,
        gradient: 'linear-gradient(145deg, #334155 0%, #0f172a 100%)',
        keywords: 'github external profile code repositories fenil1511',
      },
      {
        key: 'external:linkedin',
        section: 'Quick Actions',
        kind: 'External',
        externalUrl: SOCIAL_LINKS.linkedin.url,
        title: 'Open LinkedIn Profile',
        subtitle: SOCIAL_LINKS.linkedin.handle,
        icon: LinkedInIcon,
        gradient: 'linear-gradient(145deg, #0b73db 0%, #084c91 100%)',
        keywords: 'linkedin external profile career connect',
      },
    ]

    quickActions.forEach((action) => {
      if (!seenKeys.has(action.key)) {
        seenKeys.add(action.key)
        items.push(action)
      }
    })

    return items
  }, [apps, projects])

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) {
      // Keep default listing concise & free of duplicate quick-action mirrors for Resume/Contact
      return searchItems.filter(
        (item) => item.key !== 'action:resume' && item.key !== 'action:contact',
      )
    }
    const tokens = trimmed.split(/\s+/)
    const matches = searchItems.filter((item) =>
      tokens.every((token) => item.keywords.includes(token)),
    )
    // Deduplicate identical app targets when both app & quick action match the same query
    const seenAppIds = new Set()
    return matches.filter((item) => {
      if (item.externalUrl) return true
      if (item.section === 'Quick Actions' && seenAppIds.has(item.id)) return false
      if (item.section === 'Applications') seenAppIds.add(item.id)
      return true
    })
  }, [query, searchItems])

  const groupedSections = useMemo(() => {
    const order = ['Applications', 'Projects', 'Quick Actions']
    const groups = new Map()
    filteredItems.forEach((item, flatIndex) => {
      const list = groups.get(item.section) ?? []
      list.push({ item, flatIndex })
      groups.set(item.section, list)
    })
    return order.filter((name) => groups.has(name)).map((name) => ({ name, entries: groups.get(name) }))
  }, [filteredItems])

  useEffect(() => {
    const id = window.requestAnimationFrame(() => inputRef.current?.focus())
    let ctx = null
    if (panelRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          panelRef.current,
          { y: -14, scaleX: 0.96, scaleY: 0.96, autoAlpha: 0 },
          {
            y: 0,
            scaleX: 1,
            scaleY: 1,
            autoAlpha: 1,
            duration: 0.2,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
          },
        )
      }, panelRef)
    }
    return () => {
      window.cancelAnimationFrame(id)
      ctx?.revert()
    }
  }, [])

  const launchItem = (item) => {
    if (item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer')
    } else {
      onSelectApp(item.id, item.origin)
    }
    onClose()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setSelectedIndex((prev) => (filteredItems.length ? (prev + 1) % filteredItems.length : 0))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setSelectedIndex((prev) =>
        filteredItems.length ? (prev - 1 + filteredItems.length) % filteredItems.length : 0,
      )
      return
    }
    if (event.key === 'Enter' && filteredItems[selectedIndex]) {
      event.preventDefault()
      launchItem(filteredItems[selectedIndex])
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-start justify-center bg-slate-950/38 px-3 pt-[calc(8dvh+env(safe-area-inset-top,0px))] backdrop-blur-[4px] sm:px-4 sm:pt-[14vh]"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-label="Spotlight Search"
        className="glass-popover w-full max-w-lg overflow-hidden rounded-2xl border border-indigo-200/15"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 sm:py-3.5">
          <Search className="h-4.5 w-4.5 shrink-0 text-[#38BDF8]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSelectedIndex(0)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search apps, projects, or quick actions..."
            className="w-full bg-transparent text-[15px] text-[#F1F5F9] placeholder:text-[#94A3B8] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-white/12 bg-white/[0.06] px-2 py-1 text-[11px] font-medium text-[#CBD5E1] sm:hidden"
          >
            Close
          </button>
          <kbd className="hidden rounded border border-white/12 bg-[#171C2B] px-1.5 py-0.5 font-mono text-[10px] text-[#94A3B8] sm:inline">
            ESC
          </kbd>
        </div>

        <div className="window-content max-h-[58dvh] overflow-y-auto p-2 sm:max-h-96">
          {filteredItems.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-[#94A3B8]">
              No matching apps, projects, or actions found.
            </p>
          ) : (
            groupedSections.map((group, groupIdx) => (
              <div key={group.name} className={groupIdx > 0 ? 'mt-2 border-t border-white/[0.07] pt-2' : ''}>
                <div className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  {group.name}
                </div>
                {group.entries.map(({ item, flatIndex }) => {
                  const Icon = item.icon
                  const isSelected = flatIndex === selectedIndex
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(flatIndex)}
                      onClick={() => launchItem(item)}
                      className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition-colors sm:min-h-0 ${
                        isSelected
                          ? 'border-[#38BDF8]/30 bg-[#38BDF8]/[0.14] text-[#F1F5F9]'
                          : 'border-transparent text-[#CBD5E1] hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 text-white shadow-sm"
                          style={{ background: item.gradient }}
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.9} />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium leading-tight">
                            <HighlightedText text={item.title} query={query} />
                          </div>
                          <div className="truncate text-[11.5px] text-[#94A3B8]">
                            {item.kind} &middot; <HighlightedText text={item.subtitle} query={query} />
                          </div>
                        </div>
                      </div>
                      {item.externalUrl ? (
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
                      ) : isSelected ? (
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                      ) : null}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
