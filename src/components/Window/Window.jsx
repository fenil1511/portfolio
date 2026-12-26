import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Maximize2, Minimize2, Minus, X } from 'lucide-react'
import { getGenieSkew, getOriginRect, getWindowToOriginTransform } from './windowMotion'

const MENU_BAR_HEIGHT = 32
const DOCK_SAFE_AREA = 104

export const Window = memo(function Window({
  app,
  windowState,
  isFocused,
  onFocus,
  onOpenApp,
  onRequestClose,
  onCloseComplete,
  onMinimize,
  onToggleMaximize,
  onMove,
}) {
  const windowRef = useRef(null)
  const dragRef = useRef(null)
  const timelineRef = useRef(null)
  const closeFallbackRef = useRef(null)
  const initialOriginRef = useRef(windowState.launchOrigin)
  const launchOriginRef = useRef(windowState.launchOrigin)
  const wasMinimizedRef = useRef(false)
  const wasClosingRef = useRef(false)
  const [isDragging, setIsDragging] = useState(false)
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  )

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    launchOriginRef.current = windowState.launchOrigin
  }, [windowState.launchOrigin])

  const Icon = app.icon
  const AppComponent = app.component

  const killActiveMotion = useCallback(() => {
    if (closeFallbackRef.current !== null) {
      window.clearTimeout(closeFallbackRef.current)
      closeFallbackRef.current = null
    }
    if (timelineRef.current) {
      timelineRef.current.kill()
      timelineRef.current = null
    }
    if (windowRef.current) {
      gsap.killTweensOf(windowRef.current)
    }
  }, [])

  useEffect(() => {
    return () => killActiveMotion()
  }, [killActiveMotion])

  // Open animation — zoom cleanly out from originating dock item, desktop folder, or project card
  useLayoutEffect(() => {
    const el = windowRef.current
    if (!el) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      gsap.set(el, { opacity: 1, visibility: 'visible', clearProps: 'transform' })
      return undefined
    }

    const originRect = getOriginRect(initialOriginRef.current ?? app.fallbackOrigin, app.id, false)
    const { dx, dy, scaleX, scaleY } = getWindowToOriginTransform(el, originRect)

    killActiveMotion()
    const tween = gsap.fromTo(
      el,
      {
        x: dx,
        y: dy,
        scaleX: Math.max(0.22, scaleX),
        scaleY: Math.max(0.22, scaleY),
        opacity: 1,
        visibility: 'visible',
        transformOrigin: 'center center',
      },
      {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
        duration: 0.22,
        ease: 'power3.out',
        overwrite: true,
        clearProps: 'transform,opacity,visibility',
        onComplete: () => {
          if (timelineRef.current === tween) {
            timelineRef.current = null
          }
        },
      },
    )
    timelineRef.current = tween

    return () => {
      tween.kill()
      if (timelineRef.current === tween) {
        timelineRef.current = null
      }
      if (!wasClosingRef.current && !wasMinimizedRef.current) {
        gsap.set(el, { clearProps: 'transform,opacity,visibility' })
      }
    }
  }, [app.fallbackOrigin, app.id, killActiveMotion])

  // Close animation — driven strictly by windowState.isClosing so red button and desktop toggle share one path
  useEffect(() => {
    const el = windowRef.current
    if (!el) return undefined

    if (!windowState.isClosing) {
      // If user re-opened during close animation, restore smoothly
      if (wasClosingRef.current) {
        wasClosingRef.current = false
        killActiveMotion()
        gsap.to(el, {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          skewX: 0,
          opacity: 1,
          visibility: 'visible',
          duration: 0.2,
          ease: 'power3.out',
          overwrite: true,
          clearProps: 'transform,opacity,visibility',
        })
      }
      return undefined
    }

    wasClosingRef.current = true
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      onCloseComplete(app.id)
      return undefined
    }

    let finished = false
    const finalize = () => {
      if (finished) return
      finished = true
      if (closeFallbackRef.current !== null) {
        window.clearTimeout(closeFallbackRef.current)
        closeFallbackRef.current = null
      }
      timelineRef.current = null
      onCloseComplete(app.id)
    }

    const originRect = getOriginRect(
      launchOriginRef.current ?? app.fallbackOrigin,
      app.id,
      false,
    )
    const { dx, dy, scaleX, scaleY } = getWindowToOriginTransform(el, originRect)

    killActiveMotion()
    // Safety fallback ensures window is always removed even if browser throttles rAF
    closeFallbackRef.current = window.setTimeout(finalize, 360)

    const tween = gsap.to(el, {
      x: dx,
      y: dy,
      scaleX,
      scaleY,
      opacity: 0,
      duration: 0.2,
      ease: 'power3.in',
      overwrite: true,
      onComplete: finalize,
    })
    timelineRef.current = tween

    return () => {
      if (closeFallbackRef.current !== null) {
        window.clearTimeout(closeFallbackRef.current)
        closeFallbackRef.current = null
      }
      tween.kill()
      if (timelineRef.current === tween) {
        timelineRef.current = null
      }
    }
  }, [app.fallbackOrigin, app.id, killActiveMotion, onCloseComplete, windowState.isClosing])

  // Genie-inspired minimize and restore animation (driven strictly by windowState.isMinimized)
  useEffect(() => {
    const el = windowRef.current
    if (!el || windowState.isClosing) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (windowState.isMinimized) {
      wasMinimizedRef.current = true
      if (prefersReduced) {
        gsap.set(el, { opacity: 0, visibility: 'hidden' })
        return undefined
      }

      const originRect = getOriginRect(
        launchOriginRef.current ?? app.fallbackOrigin,
        app.id,
        !app.fallbackOrigin,
      )
      const { dx, dy } = getWindowToOriginTransform(el, originRect)
      const skewX = getGenieSkew(dx)

      killActiveMotion()
      const tl = gsap.timeline({
        defaults: { overwrite: true },
        onComplete: () => {
          if (timelineRef.current === tl) {
            timelineRef.current = null
          }
          gsap.set(el, { opacity: 0, visibility: 'hidden' })
        },
      })

      tl.to(el, {
        scaleX: 0.72,
        scaleY: 0.86,
        skewX: skewX * 0.55,
        y: dy * 0.22,
        x: dx * 0.16,
        duration: 0.1,
        ease: 'power2.in',
      }).to(
        el,
        {
          x: dx,
          y: dy,
          scaleX: 0.08,
          scaleY: 0.1,
          skewX,
          opacity: 0,
          duration: 0.18,
          ease: 'power3.in',
        },
        '-=0.02',
      )

      timelineRef.current = tl
      return () => {
        tl.kill()
        if (timelineRef.current === tl) {
          timelineRef.current = null
        }
      }
    }

    if (wasMinimizedRef.current) {
      wasMinimizedRef.current = false
      if (prefersReduced) {
        gsap.set(el, { opacity: 1, visibility: 'visible', clearProps: 'transform' })
        return undefined
      }

      const originRect = getOriginRect(
        launchOriginRef.current ?? app.fallbackOrigin,
        app.id,
        !app.fallbackOrigin,
      )
      const { dx, dy } = getWindowToOriginTransform(el, originRect)
      const skewX = getGenieSkew(dx)

      killActiveMotion()
      gsap.set(el, { visibility: 'visible' })
      const tl = gsap.timeline({
        defaults: { overwrite: true },
        onComplete: () => {
          if (timelineRef.current === tl) {
            timelineRef.current = null
          }
          gsap.set(el, { clearProps: 'transform,opacity,visibility' })
        },
      })

      tl.fromTo(
        el,
        {
          x: dx,
          y: dy,
          scaleX: 0.08,
          scaleY: 0.1,
          skewX,
          opacity: 0.9,
          visibility: 'visible',
        },
        {
          x: dx * 0.14,
          y: dy * 0.18,
          scaleX: 0.8,
          scaleY: 0.9,
          skewX: skewX * 0.4,
          opacity: 1,
          duration: 0.15,
          ease: 'power2.out',
        },
      ).to(el, {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        skewX: 0,
        opacity: 1,
        duration: 0.13,
        ease: 'power3.out',
      })

      timelineRef.current = tl
      return () => {
        tl.kill()
        if (timelineRef.current === tl) {
          timelineRef.current = null
        }
        if (!windowState.isClosing) {
          gsap.set(el, { clearProps: 'transform,opacity,visibility' })
        }
      }
    }

    return undefined
  }, [app.fallbackOrigin, app.id, killActiveMotion, windowState.isClosing, windowState.isMinimized])

  const stopControlPointer = useCallback((event) => {
    event.stopPropagation()
  }, [])

  const handleCloseClick = useCallback(
    (event) => {
      event.stopPropagation()
      if (windowRef.current?.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
      onRequestClose(app.id)
    },
    [app.id, onRequestClose],
  )

  const handleMinimizeClick = useCallback(
    (event) => {
      event.stopPropagation()
      if (windowState.isClosing) return
      if (windowRef.current?.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
      onMinimize(app.id)
    },
    [app.id, onMinimize, windowState.isClosing],
  )

  const handleMaximizeClick = useCallback(
    (event) => {
      event.stopPropagation()
      if (windowState.isClosing) return
      onToggleMaximize(app.id)
    },
    [app.id, onToggleMaximize, windowState.isClosing],
  )

  const handleTitleBarPointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    if (event.target.closest('button')) return
    onFocus(app.id)
    if (windowState.isMaximized || windowState.isClosing) return

    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: windowState.position.x,
      originY: windowState.position.y,
    }
    setIsDragging(true)
  }

  const handleTitleBarPointerMove = (event) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return
    const dx = event.clientX - dragRef.current.startX
    const dy = event.clientY - dragRef.current.startY

    const vw = window.innerWidth
    const vh = window.innerHeight
    const minVisibleX = 120
    const nextX = Math.max(
      -(windowState.size.width - minVisibleX),
      Math.min(dragRef.current.originX + dx, vw - minVisibleX),
    )
    const nextY = Math.max(
      MENU_BAR_HEIGHT,
      Math.min(dragRef.current.originY + dy, vh - DOCK_SAFE_AREA - 36),
    )

    onMove(app.id, { x: nextX, y: nextY })
  }

  const handleTitleBarPointerUp = (event) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return
    dragRef.current = null
    setIsDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const isMobileViewport = viewportWidth < 640
  const isTabletViewport = viewportWidth >= 640 && viewportWidth < 1024

  const geometryStyle = isMobileViewport
    ? {
      left: 6,
      top: `calc(${MENU_BAR_HEIGHT}px + env(safe-area-inset-top, 0px) + 6px)`,
      width: 'calc(100vw - 12px)',
      height: `calc(100dvh - ${MENU_BAR_HEIGHT}px - env(safe-area-inset-top, 0px) - 82px - env(safe-area-inset-bottom, 0px) - 12px)`,
      zIndex: windowState.zIndex,
    }
    : windowState.isMaximized
      ? {
        left: 10,
        top: MENU_BAR_HEIGHT + 8,
        width: 'calc(100vw - 20px)',
        height: `calc(100dvh - ${MENU_BAR_HEIGHT + DOCK_SAFE_AREA + 16}px)`,
        zIndex: windowState.zIndex,
      }
      : isTabletViewport
        ? {
          left: Math.max(12, Math.min(windowState.position.x, Math.max(12, viewportWidth - Math.min(windowState.size.width, viewportWidth - 24) - 12))),
          top: windowState.position.y,
          width: Math.min(windowState.size.width, viewportWidth - 24),
          height: windowState.size.height,
          zIndex: windowState.zIndex,
        }
        : {
          left: windowState.position.x,
          top: windowState.position.y,
          width: windowState.size.width,
          height: windowState.size.height,
          zIndex: windowState.zIndex,
        }

  const isInert = windowState.isMinimized || windowState.isClosing

  // Synchronously evict focus BEFORE applying inert / aria-hidden so no focused descendant
  // can ever remain inside a hidden dialog (prevents browser aria-hidden focus warning).
  useLayoutEffect(() => {
    const el = windowRef.current
    if (!el) return

    if (isInert) {
      if (el.contains(document.activeElement) && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
      el.setAttribute('aria-hidden', 'true')
      el.setAttribute('inert', '')
    } else {
      el.removeAttribute('inert')
      el.removeAttribute('aria-hidden')
    }
  }, [isInert])

  return (
    <section
      ref={windowRef}
      role="dialog"
      tabIndex={-1}
      data-window-id={app.id}
      aria-label={app.title}
      style={geometryStyle}
      onFocusCapture={(event) => {
        if (isInert) {
          if (event.target instanceof HTMLElement) {
            event.target.blur()
          }
          return
        }
        if (!isFocused) {
          onFocus(app.id)
        }
      }}
      onPointerDown={(event) => {
        event.stopPropagation()
        if (!isInert) onFocus(app.id)
      }}
      className={`glass-window fixed flex flex-col overflow-hidden rounded-2xl will-change-transform focus:outline-none ${isFocused ? 'glass-window-focused' : 'glass-window-inactive'
        } ${isInert ? 'pointer-events-none' : 'pointer-events-auto'} ${isDragging
          ? 'cursor-grabbing select-none'
          : 'transition-[left,top,width,height,box-shadow,border-color] duration-200 ease-out'
        }`}
    >
      <div
        onPointerDown={handleTitleBarPointerDown}
        onPointerMove={handleTitleBarPointerMove}
        onPointerUp={handleTitleBarPointerUp}
        onPointerCancel={handleTitleBarPointerUp}
        onDoubleClick={() => {
          if (!isInert) onToggleMaximize(app.id)
        }}
        className={`relative flex h-12 shrink-0 touch-none items-center justify-between border-b px-4 ${isFocused
            ? 'border-indigo-200/12 bg-gradient-to-b from-[#171d2e] to-[#121728]'
            : 'border-white/[0.07] bg-[#0e1320]'
          } ${windowState.isMaximized ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        {/* Subtle primary-accent focus indicator along top edge of active window */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-12 top-0 h-[1.5px] rounded-full transition-opacity duration-200 ${isFocused
              ? 'bg-gradient-to-r from-transparent via-[#38BDF8]/55 to-transparent opacity-100'
              : 'opacity-0'
            }`}
        />

        <div className="traffic-group flex items-center gap-3 sm:gap-2.5">
          <button
            type="button"
            onPointerDown={stopControlPointer}
            onClick={handleCloseClick}
            aria-label={`Close ${app.title}`}
            className="traffic-btn relative flex h-[15px] w-[15px] items-center justify-center rounded-full bg-[#ff5f57] text-[#4d0906] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.28),0_1px_2px_rgba(0,0,0,0.3)] transition-all duration-150 before:absolute before:-inset-2.5 before:content-[''] hover:scale-110 hover:brightness-110 hover:ring-2 hover:ring-[#ff5f57]/30 active:scale-95 sm:before:hidden"
          >
            <X className="traffic-glyph h-2.5 w-2.5" strokeWidth={2.7} />
          </button>
          <button
            type="button"
            onPointerDown={stopControlPointer}
            onClick={handleMinimizeClick}
            aria-label={`Minimize ${app.title}`}
            className="traffic-btn relative flex h-[15px] w-[15px] items-center justify-center rounded-full bg-[#febc2e] text-[#5e3b00] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.28),0_1px_2px_rgba(0,0,0,0.3)] transition-all duration-150 before:absolute before:-inset-2.5 before:content-[''] hover:scale-110 hover:brightness-110 hover:ring-2 hover:ring-[#febc2e]/30 active:scale-95 sm:before:hidden"
          >
            <Minus className="traffic-glyph h-2.5 w-2.5" strokeWidth={2.7} />
          </button>
          <button
            type="button"
            onPointerDown={stopControlPointer}
            onClick={handleMaximizeClick}
            aria-label={windowState.isMaximized ? `Restore ${app.title}` : `Maximize ${app.title}`}
            className={`traffic-btn relative items-center justify-center rounded-full bg-[#28c840] text-[#094412] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.28),0_1px_2px_rgba(0,0,0,0.3)] transition-all duration-150 before:absolute before:-inset-2.5 before:content-[''] hover:scale-110 hover:brightness-110 hover:ring-2 hover:ring-[#28c840]/30 active:scale-95 sm:flex sm:before:hidden ${
              isMobileViewport ? 'hidden' : 'flex h-[15px] w-[15px]'
            } h-[15px] w-[15px]`}
          >
            {windowState.isMaximized ? (
              <Minimize2 className="traffic-glyph h-[9px] w-[9px]" strokeWidth={2.6} />
            ) : (
              <Maximize2 className="traffic-glyph h-[9px] w-[9px]" strokeWidth={2.6} />
            )}
          </button>
        </div>

        <div className="pointer-events-none absolute left-1/2 flex max-w-[58%] -translate-x-1/2 items-center gap-2 truncate">
          <Icon
            className={`h-3.5 w-3.5 shrink-0 transition-colors ${isFocused ? 'text-[#38BDF8]' : 'text-[#94A3B8]'
              }`}
            strokeWidth={2}
          />
          <span
            className={`truncate text-[13px] font-medium tracking-tight transition-colors ${isFocused ? 'text-[#F1F5F9]' : 'text-[#94A3B8]'
              }`}
          >
            {app.title}
          </span>
        </div>

        <div className="w-16 shrink-0" aria-hidden="true" />
      </div>

      <div className="window-content relative min-h-0 flex-1 overflow-y-auto bg-[#0f172a]">
        <AppComponent
          app={app}
          onOpenApp={onOpenApp}
          payload={windowState.payload}
          payloadNonce={windowState.payloadNonce}
        />
      </div>
    </section>
  )
})
