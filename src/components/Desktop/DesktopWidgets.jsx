import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { CalendarDays, GripHorizontal, MapPin, X } from 'lucide-react'
import { PROFILE } from '../../data/portfolioData'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < firstDay; i += 1) cells.push(null)
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day)
  return cells
}

export function DesktopWidgets({ visible = false, clock, hasOpenWindows, onHide }) {
  const innerRef = useRef(null)
  const dragRef = useRef(null)
  const [rendered, setRendered] = useState(visible)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  // Keep mounted while animating out; mount immediately when toggled on
  if (visible && !rendered) {
    setRendered(true)
  }

  const calendarCells = useMemo(
    () => buildMonthGrid(clock.year, clock.month),
    [clock.month, clock.year],
  )

  // Subtle GSAP fade-in when enabled, smooth fade-out when disabled
  useLayoutEffect(() => {
    if (!rendered) return undefined
    const el = innerRef.current
    if (!el) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (visible) {
      if (prefersReduced) {
        gsap.set(el, { opacity: 1, y: 0, clearProps: 'transform,opacity' })
        return undefined
      }

      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            ease: 'power3.out',
            overwrite: true,
            clearProps: 'transform,opacity',
          },
        )
      }, el)

      return () => ctx.revert()
    }

    if (prefersReduced) {
      const id = window.setTimeout(() => setRendered(false), 0)
      return () => window.clearTimeout(id)
    }

    let finished = false
    const finalize = () => {
      if (finished) return
      finished = true
      setRendered(false)
    }

    const fallback = window.setTimeout(finalize, 320)
    const ctx = gsap.context(() => {
      gsap.to(el, {
        opacity: 0,
        y: 8,
        duration: 0.2,
        ease: 'power2.in',
        overwrite: true,
        onComplete: finalize,
      })
    }, el)

    return () => {
      window.clearTimeout(fallback)
      ctx.revert()
    }
  }, [rendered, visible])

  // Ensure drag state resets safely if hidden mid-drag
  useEffect(() => {
    if (!visible && dragRef.current) {
      dragRef.current = null
    }
  }, [visible])

  const handlePointerDown = (event) => {
    if (!visible) return
    if (event.button !== 0 && event.pointerType === 'mouse') return
    if (event.target.closest('button')) return
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    }
    setIsDragging(true)
  }

  const handlePointerMove = (event) => {
    const state = dragRef.current
    if (!state || state.pointerId !== event.pointerId) return
    const dx = event.clientX - state.startX
    const dy = event.clientY - state.startY
    const vw = window.innerWidth
    const vh = window.innerHeight
    const maxOffsetX = Math.max(40, Math.round(vw * 0.24))
    const maxOffsetY = Math.max(40, Math.round(vh * 0.16))
    setOffset({
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, Math.round(state.originX + dx))),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, Math.round(state.originY + dy))),
    })
  }

  const handlePointerUp = (event) => {
    const state = dragRef.current
    if (!state || state.pointerId !== event.pointerId) return
    dragRef.current = null
    setIsDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  if (!rendered) return null

  const isInert = !visible || hasOpenWindows

  return (
    <aside
      aria-label="Desktop widgets"
      aria-hidden={!visible ? 'true' : undefined}
      inert={isInert ? '' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        transform: `translate3d(calc(-50% + ${offset.x}px), ${offset.y}px, 0)`,
      }}
      className={`group/widgets fixed left-1/2 top-[43%] z-[4] hidden w-[min(670px,calc(100vw-356px))] flex-col items-center sm:flex md:top-[44%] ${
        isInert ? 'pointer-events-none' : 'pointer-events-auto'
      } ${hasOpenWindows ? 'opacity-15 blur-[0.5px] transition-opacity duration-500' : 'opacity-100'} ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <div ref={innerRef} className="flex w-full flex-col items-center gap-2">
        {/* Subtle drag handle & hide control */}
        <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0E111A]/65 px-2.5 py-0.5 text-[10px] text-[#94A3B8] opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover/widgets:opacity-100 group-focus-within/widgets:opacity-100">
          <GripHorizontal className="h-3 w-3" aria-hidden="true" />
          <span>Drag widgets</span>
          <span className="h-2.5 w-px bg-white/15" aria-hidden="true" />
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onHide?.()
            }}
            aria-label="Hide desktop widgets"
            className="inline-flex items-center gap-0.5 rounded px-1 text-[#CBD5E1] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]"
          >
            <X className="h-2.5 w-2.5" />
            <span>Hide</span>
          </button>
        </div>

        {/* 3-card compact widget row */}
        <div className="grid w-full grid-cols-1 gap-2.5 lg:grid-cols-[1.05fr_1.15fr_1.2fr]">
          {/* Clock Widget */}
          <section
            aria-label="Clock widget"
            className="glass-widget flex flex-col justify-between rounded-2xl p-3.5 text-left"
          >
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-200/70">
              Local Time
            </div>
            <div className="my-1.5 flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="text-[28px] font-light leading-none tracking-[-0.03em] text-[#F1F5F9] tabular-nums">
                {clock.timeDigits}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-wide text-[#38BDF8]">
                {clock.period}
              </span>
            </div>
            <div className="truncate text-[11px] font-medium text-[#CBD5E1]/85">
              {clock.fullDate}
            </div>
          </section>

          {/* Calendar Widget */}
          <section
            aria-label="Calendar widget"
            className="glass-widget flex flex-col justify-between rounded-2xl p-3 text-left"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="truncate text-[10.5px] font-semibold tracking-wide text-[#F1F5F9]">
                {clock.monthYear}
              </span>
              <CalendarDays className="h-3 w-3 shrink-0 text-[#38BDF8]/85" aria-hidden="true" />
            </div>
            <div className="grid grid-cols-7 gap-y-0.5 text-center text-[9px] font-semibold text-[#94A3B8]">
              {WEEKDAYS.map((day, idx) => (
                <span key={idx}>{day}</span>
              ))}
            </div>
            <div className="mt-0.5 grid grid-cols-7 gap-y-0.5 text-center text-[9.5px] tabular-nums">
              {calendarCells.map((day, idx) => {
                if (day === null) return <span key={`empty-${idx}`} />
                const isToday = day === clock.day
                return (
                  <span
                    key={day}
                    className={`mx-auto flex h-[15px] w-[15px] items-center justify-center rounded-full leading-none ${
                      isToday
                        ? 'bg-[#38BDF8]/25 font-semibold text-[#F1F5F9] ring-1 ring-[#38BDF8]/60'
                        : 'text-[#CBD5E1]/85'
                    }`}
                  >
                    {day}
                  </span>
                )
              })}
            </div>
          </section>

          {/* Profile Widget */}
          <section
            aria-label="Profile widget"
            className="glass-widget flex flex-col justify-between rounded-2xl p-3.5 text-left"
          >
            <div className="flex items-center gap-2.5">
              <div
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-indigo-200/20 bg-gradient-to-br from-[#647FA8]/70 to-[#2b3854]/90 text-[11px] font-semibold tracking-wide text-[#F1F5F9] shadow-inner"
              >
                FP
              </div>
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-semibold leading-tight text-[#F1F5F9]">
                  {PROFILE.name}
                </div>
                <div className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-[#94A3B8]">
                  <MapPin className="h-2.5 w-2.5 shrink-0 text-[#38BDF8]/80" aria-hidden="true" />
                  <span className="truncate">Surat, Gujarat, India</span>
                </div>
              </div>
            </div>
            <p className="mt-2 line-clamp-2 text-[10.5px] leading-relaxed text-[#CBD5E1]/85">
              Aspiring Analyst | Turning Data into Actionable Insights
            </p>
          </section>
        </div>
      </div>
    </aside>
  )
}
