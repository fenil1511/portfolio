import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { BarChart3, FileText, Folder, Mail, UserRound } from 'lucide-react'

const DOCK_ITEMS = [
  { id: 'about', label: 'About', icon: UserRound },
  { id: 'projects', label: 'Projects', icon: Folder },
  { id: 'skills', label: 'Skills', icon: BarChart3 },
  { id: 'contact', label: 'Contact', icon: Mail },
  { id: 'resume', label: 'Resume', icon: FileText },
]

const BASE_SCALE = 1
const MAX_SCALE = 1.3
const MAX_LIFT = -9
const MAX_SPREAD = 14
const INFLUENCE_RANGE = 175

export const Dock = memo(function Dock({ apps, windows, activeWindowId, onDockClick }) {
  const navRef = useRef(null)
  const itemRefs = useRef({})
  const quickSettersRef = useRef({})
  const baseCentersRef = useRef({})
  const rafRef = useRef(null)
  const bounceTimeoutRef = useRef(null)
  const lastPointerXRef = useRef(null)
  const isTouchRef = useRef(false)
  const [isTouchDevice, setIsTouchDevice] = useState(false)
  const [hoveredAppId, setHoveredAppId] = useState(null)

  const dockEntries = useMemo(() => {
    const validIds = new Set(apps.map((app) => app.id))
    return DOCK_ITEMS.filter((item) => validIds.has(item.id))
  }, [apps])

  // Cache un-transformed horizontal center of each dock item relative to viewport
  const measureBaseCenters = useCallback(() => {
    const navEl = navRef.current
    if (!navEl) return
    const navRect = navEl.getBoundingClientRect()
    const nextCenters = {}
    dockEntries.forEach((item) => {
      const el = itemRefs.current[item.id]
      if (!el) return
      // offsetLeft/offsetWidth are completely unaffected by GSAP transform: scale()
      nextCenters[item.id] = navRect.left + el.offsetLeft + el.offsetWidth / 2
    })
    baseCentersRef.current = nextCenters
  }, [dockEntries])

  useEffect(() => {
    const mq = window.matchMedia('(hover: none), (pointer: coarse)')
    const sync = () => {
      isTouchRef.current = mq.matches
      setIsTouchDevice(mq.matches)
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  // Pre-create reusable gsap.quickTo setters once per dock item (split scaleX/scaleY since
  // GSAP's shorthand "scale" is not eligible for .resetTo() inside quickTo)
  useLayoutEffect(() => {
    const navEl = navRef.current
    const currentRefs = itemRefs.current
    const ctx = gsap.context(() => {
      const setters = {}
      dockEntries.forEach((item) => {
        const el = currentRefs[item.id]
        if (!el) return
        setters[item.id] = {
          scaleX: gsap.quickTo(el, 'scaleX', { duration: 0.22, ease: 'power3.out' }),
          scaleY: gsap.quickTo(el, 'scaleY', { duration: 0.22, ease: 'power3.out' }),
          x: gsap.quickTo(el, 'x', { duration: 0.24, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' }),
        }
      })
      quickSettersRef.current = setters
    }, navEl ?? undefined)

    measureBaseCenters()
    const resizeObserver = navEl ? new ResizeObserver(measureBaseCenters) : null
    if (resizeObserver && navEl) resizeObserver.observe(navEl)
    window.addEventListener('resize', measureBaseCenters)

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      if (bounceTimeoutRef.current !== null) {
        window.clearTimeout(bounceTimeoutRef.current)
        bounceTimeoutRef.current = null
      }
      if (resizeObserver) resizeObserver.disconnect()
      window.removeEventListener('resize', measureBaseCenters)
      Object.values(currentRefs).forEach((el) => {
        if (el) gsap.killTweensOf(el)
      })
      ctx.revert()
      quickSettersRef.current = {}
    }
  }, [dockEntries, measureBaseCenters])

  const applyMagnification = useCallback(() => {
    rafRef.current = null
    const pointerX = lastPointerXRef.current
    if (pointerX === null || isTouchRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Compute smooth magnification + natural horizontal neighbor spread
    const influences = dockEntries.map((item) => {
      const centerX = baseCentersRef.current[item.id]
      if (centerX === undefined) return { item, eased: 0, centerX: 0 }
      const distance = Math.abs(pointerX - centerX)
      if (distance >= INFLUENCE_RANGE) return { item, eased: 0, centerX }
      const t = 1 - distance / INFLUENCE_RANGE
      const eased = Math.cos(((1 - t) * Math.PI) / 2)
      return { item, eased, centerX }
    })

    influences.forEach(({ item, eased, centerX }) => {
      const setter = quickSettersRef.current[item.id]
      if (!setter) return

      const nextScale = BASE_SCALE + (MAX_SCALE - BASE_SCALE) * eased
      // Push neighboring icons subtly away from the cursor so enlarged icons have breathing room
      const offsetDir = centerX === 0 ? 0 : Math.max(-1, Math.min(1, (centerX - pointerX) / (INFLUENCE_RANGE * 0.55)))
      const pushX = offsetDir * Math.sin(eased * Math.PI) * MAX_SPREAD

      setter.scaleX(nextScale)
      setter.scaleY(nextScale)
      setter.x(pushX)
      setter.y(MAX_LIFT * eased)
    })
  }, [dockEntries])

  const handleNavPointerEnter = useCallback(() => {
    if (isTouchDevice) return
    measureBaseCenters()
  }, [isTouchDevice, measureBaseCenters])

  const handleNavPointerMove = useCallback(
    (event) => {
      if (isTouchRef.current || event.pointerType === 'touch') return
      lastPointerXRef.current = event.clientX
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(applyMagnification)
      }
    },
    [applyMagnification],
  )

  const handleNavPointerLeave = useCallback(() => {
    lastPointerXRef.current = null
    setHoveredAppId(null)
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (isTouchRef.current) return

    dockEntries.forEach((item) => {
      const setter = quickSettersRef.current[item.id]
      if (!setter) return
      setter.scaleX(BASE_SCALE)
      setter.scaleY(BASE_SCALE)
      setter.x(0)
      setter.y(0)
    })
  }, [dockEntries])

  const handleItemPointerEnter = useCallback(
    (itemId, event) => {
      if (isTouchDevice || event.pointerType === 'touch') return
      setHoveredAppId(itemId)
    },
    [isTouchDevice],
  )

  const handleItemPointerLeave = useCallback((itemId) => {
    setHoveredAppId((prev) => (prev === itemId ? null : prev))
  }, [])

  const handleClick = (itemId) => {
    const el = itemRefs.current[itemId]
    const action = onDockClick(itemId, activeWindowId)

    if (
      el &&
      (action === 'launched' || action === 'restored') &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const setter = quickSettersRef.current[itemId]
      if (setter) {
        if (bounceTimeoutRef.current !== null) {
          window.clearTimeout(bounceTimeoutRef.current)
        }
        setter.y(-14)
        bounceTimeoutRef.current = window.setTimeout(() => {
          bounceTimeoutRef.current = null
          if (lastPointerXRef.current === null) {
            setter.y(0)
          } else {
            applyMagnification()
          }
        }, 120)
      }
    }
  }

  return (
    <div
      data-startup-dock
      style={{ bottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}
      className="pointer-events-none fixed inset-x-0 z-[850] flex justify-center px-2 sm:bottom-4 sm:px-4"
    >
      <nav
        ref={navRef}
        aria-label="Application dock"
        onPointerEnter={handleNavPointerEnter}
        onPointerMove={handleNavPointerMove}
        onPointerLeave={handleNavPointerLeave}
        className="glass-dock pointer-events-auto relative flex w-full max-w-[390px] items-end justify-between gap-0.5 rounded-[20px] px-1.5 py-1.5 sm:w-auto sm:max-w-full sm:justify-center sm:gap-2 sm:overflow-visible sm:rounded-[22px] sm:px-4 sm:py-2.5"
      >
        {dockEntries.map((item) => {
          const Icon = item.icon
          const win = windows[item.id]
          const isOpen = Boolean(win?.isOpen)
          const isMinimized = Boolean(win?.isMinimized)
          const isClosing = Boolean(win?.isClosing)
          const isActive = Boolean(isOpen && !isMinimized && !isClosing && activeWindowId === item.id)
          const isHovered = hoveredAppId === item.id

          let buttonStateClasses = 'bg-transparent text-[#CBD5E1]'
          if (isActive && isHovered) {
            buttonStateClasses =
              'bg-[#38BDF8]/[0.2] text-[#F1F5F9] shadow-[inset_0_1px_0_rgba(56,189,248,0.28)]'
          } else if (isActive) {
            buttonStateClasses =
              'bg-[#38BDF8]/[0.14] text-[#F1F5F9] shadow-[inset_0_1px_0_rgba(56,189,248,0.22)]'
          } else if (isHovered) {
            buttonStateClasses =
              'bg-white/[0.09] text-[#F1F5F9] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
          } else if (isOpen && !isMinimized && !isClosing) {
            buttonStateClasses = 'bg-transparent text-[#F1F5F9]'
          }

          return (
            <button
              key={item.id}
              ref={(node) => {
                itemRefs.current[item.id] = node
              }}
              type="button"
              data-launch-origin={`dock-${item.id}`}
              onPointerEnter={(event) => handleItemPointerEnter(item.id, event)}
              onPointerLeave={() => handleItemPointerLeave(item.id)}
              onFocus={() => setHoveredAppId(item.id)}
              onBlur={() => handleItemPointerLeave(item.id)}
              onClick={() => handleClick(item.id)}
              aria-pressed={isActive}
              aria-label={`${item.label}${isOpen && !isClosing ? (isMinimized ? ' (minimized)' : ' (open)') : ''}`}
              style={{ transformOrigin: 'bottom center' }}
              className={`dock-label relative flex min-h-[48px] min-w-0 flex-1 shrink flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 transition-[background-color,color,box-shadow] duration-150 will-change-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/65 sm:min-h-0 sm:min-w-[68px] sm:flex-none sm:shrink-0 sm:gap-1 sm:rounded-2xl sm:px-3 sm:py-2 sm:active:scale-100 ${buttonStateClasses}`}
            >
              {/* Floating macOS-style label tooltip above hovered icon on desktop */}
              <span
                aria-hidden="true"
                className={`glass-tooltip pointer-events-none absolute -top-10 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#F1F5F9] shadow-lg transition-all duration-150 sm:block ${
                  isHovered && !isTouchDevice
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-1 opacity-0'
                }`}
              >
                {item.label}
                {isOpen && !isClosing && isMinimized ? ' (Min)' : ''}
              </span>

              <Icon
                className={`h-[19px] w-[19px] sm:h-[22px] sm:w-[22px] ${
                  isActive ? 'text-[#38BDF8]' : isHovered ? 'text-[#F1F5F9]' : 'text-[#CBD5E1]'
                }`}
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span className="truncate whitespace-nowrap text-[10.5px] font-medium leading-none tracking-[0.01em] sm:text-[12.5px]">
                {item.label}
              </span>

              <span
                aria-hidden="true"
                className={`pointer-events-none mt-0.5 h-[3px] rounded-full transition-all duration-150 ${
                  isActive
                    ? 'w-3.5 bg-[#38BDF8] sm:w-4'
                    : isOpen && !isClosing
                      ? isMinimized
                        ? 'w-1.5 bg-[#94A3B8]/60'
                        : 'w-1.5 bg-[#CBD5E1]/80'
                      : 'w-0 bg-transparent'
                }`}
              />
            </button>
          )
        })}
      </nav>
    </div>
  )
})
