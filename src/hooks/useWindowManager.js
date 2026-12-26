import { useCallback, useMemo, useRef, useState } from 'react'

const MENU_BAR_HEIGHT = 32
const DOCK_SAFE_HEIGHT = 112
const VIEWPORT_PADDING = 12

const getClampedGeometry = (defaultSize, cascadeIndex) => {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900
  const isMobile = vw < 640
  const isCompact = vw < 768

  if (isCompact) {
    const pad = isMobile ? 6 : VIEWPORT_PADDING
    const dockSafe = isMobile ? 84 : DOCK_SAFE_HEIGHT
    return {
      width: Math.max(280, vw - pad * 2),
      height: Math.max(280, vh - MENU_BAR_HEIGHT - dockSafe - pad),
      x: pad,
      y: MENU_BAR_HEIGHT + (isMobile ? 6 : 8),
      isMaximized: true,
    }
  }

  const maxWidth = Math.max(420, vw - VIEWPORT_PADDING * 2)
  const maxHeight = Math.max(320, vh - MENU_BAR_HEIGHT - DOCK_SAFE_HEIGHT - VIEWPORT_PADDING)

  const width = Math.min(defaultSize.width, maxWidth)
  const height = Math.min(defaultSize.height, maxHeight)

  const stepX = (cascadeIndex % 6) * 42
  const stepY = (cascadeIndex % 6) * 34
  const baseX = Math.round((vw - width) / 2 - 70 + stepX)
  const baseY = Math.round((vh - DOCK_SAFE_HEIGHT + MENU_BAR_HEIGHT - height) / 2 - 48 + stepY)

  const x = Math.max(VIEWPORT_PADDING, Math.min(baseX, vw - width - VIEWPORT_PADDING))
  const y = Math.max(MENU_BAR_HEIGHT + 8, Math.min(baseY, vh - DOCK_SAFE_HEIGHT - 44))

  return { width, height, x, y, isMaximized: false }
}

const getHighestVisibleWindowId = (windowsMap) => {
  let highest = null
  for (const win of Object.values(windowsMap)) {
    if (!win.isOpen || win.isMinimized || win.isClosing) continue
    if (!highest || win.zIndex > highest.zIndex) {
      highest = win
    }
  }
  return highest?.id ?? null
}

function getActiveWindowEl() {
  if (typeof document === 'undefined') return null
  const active = document.activeElement
  if (!(active instanceof HTMLElement)) return null
  return active.closest('[data-window-id]')
}

function releaseFocusFromWindow(targetId = null, nextFocusId = null) {
  if (typeof document === 'undefined') return
  const active = document.activeElement
  if (!(active instanceof HTMLElement)) return

  const containingWindow = active.closest('[data-window-id]')
  if (!containingWindow) return

  const activeWindowAttr = containingWindow.getAttribute('data-window-id')
  const shouldRelease =
    targetId === null || targetId === '*' || activeWindowAttr === targetId

  if (!shouldRelease) return

  // Blur before state update so aria-hidden / inert is never applied to a focused subtree
  active.blur()

  if (nextFocusId && nextFocusId !== activeWindowAttr) {
    const nextEl = document.querySelector(`[data-window-id="${nextFocusId}"]`)
    if (nextEl instanceof HTMLElement && !nextEl.hasAttribute('inert')) {
      nextEl.focus({ preventScroll: true })
      return
    }
  }

  const desktopEl = document.querySelector('[data-desktop-root]')
  if (desktopEl instanceof HTMLElement) {
    desktopEl.focus({ preventScroll: true })
  }
}

export function useWindowManager(appsById) {
  const [windows, setWindows] = useState({})
  const zCounterRef = useRef(10)
  const cascadeRef = useRef(0)
  const payloadNonceRef = useRef(0)

  const nextZ = useCallback((windowsMap = null) => {
    let highest = zCounterRef.current
    if (windowsMap) {
      for (const win of Object.values(windowsMap)) {
        if (typeof win?.zIndex === 'number' && win.zIndex > highest) {
          highest = win.zIndex
        }
      }
    }
    zCounterRef.current = highest + 1
    return zCounterRef.current
  }, [])

  const openApp = useCallback(
    (appId, originHint = null, payload = null) => {
      const app = appsById[appId]
      if (!app) return

      const focusedWindowEl = getActiveWindowEl()
      if (focusedWindowEl && focusedWindowEl.getAttribute('data-window-id') !== appId) {
        releaseFocusFromWindow(focusedWindowEl.getAttribute('data-window-id'), appId)
      }

      setWindows((prev) => {
        const existing = prev[appId]
        const resolvedOrigin = originHint ?? app.fallbackOrigin ?? null
        const hasPayload = payload !== null && payload !== undefined
        const nextNonce = hasPayload ? (payloadNonceRef.current += 1) : existing?.payloadNonce ?? 0

        if (existing) {
          // If closing was mid-flight and user re-opens, cancel closing cleanly and re-focus
          const isAlreadyFront =
            !existing.isMinimized &&
            !existing.isClosing &&
            getHighestVisibleWindowId(prev) === appId

          if (
            isAlreadyFront &&
            !hasPayload &&
            existing.launchOrigin === (resolvedOrigin ?? existing.launchOrigin)
          ) {
            return prev
          }

          return {
            ...prev,
            [appId]: {
              ...existing,
              isOpen: true,
              isMinimized: false,
              isClosing: false,
              launchOrigin: resolvedOrigin ?? existing.launchOrigin ?? null,
              payload: hasPayload ? payload : existing.payload ?? null,
              payloadNonce: nextNonce,
              zIndex: isAlreadyFront ? existing.zIndex : nextZ(prev),
            },
          }
        }

        const geometry = getClampedGeometry(app.defaultSize, cascadeRef.current)
        cascadeRef.current += 1

        return {
          ...prev,
          [appId]: {
            id: appId,
            isOpen: true,
            isMinimized: false,
            isMaximized: geometry.isMaximized,
            isClosing: false,
            position: { x: geometry.x, y: geometry.y },
            size: { width: geometry.width, height: geometry.height },
            restoreBounds: null,
            launchOrigin: resolvedOrigin,
            payload: hasPayload ? payload : null,
            payloadNonce: nextNonce,
            zIndex: nextZ(prev),
          },
        }
      })
    },
    [appsById, nextZ],
  )

  const focusWindow = useCallback(
    (appId, originHint = null) => {
      setWindows((prev) => {
        const target = prev[appId]
        if (!target || !target.isOpen || target.isClosing) return prev

        if (!target.isMinimized && getHighestVisibleWindowId(prev) === appId && !originHint) {
          return prev
        }

        return {
          ...prev,
          [appId]: {
            ...target,
            isMinimized: false,
            launchOrigin: originHint ?? target.launchOrigin ?? null,
            zIndex: nextZ(prev),
          },
        }
      })
    },
    [nextZ],
  )

  // Step 1 of close: evict focus safely, then flag isClosing so Window plays reverse zoom smoothly
  const requestCloseWindow = useCallback((appId, originHint = null) => {
    releaseFocusFromWindow(appId)
    setWindows((prev) => {
      const target = prev[appId]
      if (!target || target.isClosing) return prev

      // If window is already minimized/hidden, remove immediately
      if (target.isMinimized) {
        const next = { ...prev }
        delete next[appId]
        return next
      }

      return {
        ...prev,
        [appId]: {
          ...target,
          isClosing: true,
          launchOrigin: originHint ?? target.launchOrigin ?? null,
        },
      }
    })
  }, [])

  // Step 2 of close: remove window from state after animation completes
  const finishCloseWindow = useCallback((appId) => {
    releaseFocusFromWindow(appId)
    setWindows((prev) => {
      if (!prev[appId]) return prev
      const next = { ...prev }
      delete next[appId]
      return next
    })
  }, [])

  const minimizeWindow = useCallback((appId) => {
    releaseFocusFromWindow(appId)
    setWindows((prev) => {
      const target = prev[appId]
      if (!target || target.isMinimized || target.isClosing) return prev
      return {
        ...prev,
        [appId]: {
          ...target,
          isMinimized: true,
        },
      }
    })
  }, [])

  const toggleMaximize = useCallback(
    (appId) => {
      setWindows((prev) => {
        const target = prev[appId]
        if (!target || target.isClosing) return prev

        const zIndex = nextZ(prev)
        if (target.isMaximized) {
          const fallback = getClampedGeometry(
            appsById[appId]?.defaultSize ?? { width: 720, height: 480 },
            0,
          )
          return {
            ...prev,
            [appId]: {
              ...target,
              isMaximized: false,
              position: target.restoreBounds?.position ?? { x: fallback.x, y: fallback.y },
              size: target.restoreBounds?.size ?? { width: fallback.width, height: fallback.height },
              restoreBounds: null,
              zIndex,
            },
          }
        }

        return {
          ...prev,
          [appId]: {
            ...target,
            isMaximized: true,
            isMinimized: false,
            restoreBounds: {
              position: target.position,
              size: target.size,
            },
            zIndex,
          },
        }
      })
    },
    [appsById, nextZ],
  )

  const moveWindow = useCallback((appId, position) => {
    setWindows((prev) => {
      const target = prev[appId]
      if (!target || target.isClosing) return prev
      if (target.position.x === position.x && target.position.y === position.y) return prev
      return {
        ...prev,
        [appId]: {
          ...target,
          position,
        },
      }
    })
  }, [])

  // Desktop shortcut toggle:
  // 1. closed -> open
  // 2. minimized -> restore
  // 3. open behind another window -> bring to foreground
  // 4. open & focused -> close smoothly
  const handleShortcutClick = useCallback(
    (appId, originHint = null) => {
      const resolvedOrigin = originHint ?? `desktop-${appId}`
      const target = windows[appId]
      if (!target) {
        openApp(appId, resolvedOrigin)
        return 'launched'
      }
      if (target.isClosing) {
        openApp(appId, resolvedOrigin)
        return 'launched'
      }
      if (target.isMinimized) {
        focusWindow(appId, resolvedOrigin)
        return 'restored'
      }
      const frontId = getHighestVisibleWindowId(windows)
      if (frontId !== appId) {
        focusWindow(appId, resolvedOrigin)
        return 'focused'
      }
      requestCloseWindow(appId, resolvedOrigin)
      return 'closing'
    },
    [focusWindow, openApp, requestCloseWindow, windows],
  )

  const handleDockClick = useCallback(
    (appId, currentActiveWindowId) => {
      const dockOrigin = `dock-${appId}`
      const target = windows[appId]
      if (!target || target.isClosing) {
        openApp(appId, dockOrigin)
        return 'launched'
      }
      if (target.isMinimized) {
        focusWindow(appId, dockOrigin)
        return 'restored'
      }
      if (currentActiveWindowId === appId) {
        minimizeWindow(appId)
        return 'minimized'
      }
      focusWindow(appId, dockOrigin)
      return 'focused'
    },
    [focusWindow, minimizeWindow, openApp, windows],
  )

  const minimizeAll = useCallback(() => {
    releaseFocusFromWindow('*')
    setWindows((prev) => {
      const next = {}
      Object.entries(prev).forEach(([id, win]) => {
        next[id] = win.isClosing ? win : { ...win, isMinimized: true }
      })
      return next
    })
  }, [])

  const closeAll = useCallback(() => {
    releaseFocusFromWindow('*')
    setWindows({})
    cascadeRef.current = 0
  }, [])

  const centerActiveWindow = useCallback(
    (currentActiveWindowId) => {
      if (!currentActiveWindowId) return
      setWindows((prev) => {
        const target = prev[currentActiveWindowId]
        if (!target || target.isMaximized || target.isClosing) return prev
        const vw = window.innerWidth
        const vh = window.innerHeight
        const x = Math.max(VIEWPORT_PADDING, Math.round((vw - target.size.width) / 2))
        const y = Math.max(
          MENU_BAR_HEIGHT + 8,
          Math.round((vh - DOCK_SAFE_HEIGHT + MENU_BAR_HEIGHT - target.size.height) / 2),
        )
        return {
          ...prev,
          [currentActiveWindowId]: {
            ...target,
            isMinimized: false,
            position: { x, y },
            zIndex: nextZ(prev),
          },
        }
      })
    },
    [nextZ],
  )

  const arrangeWindows = useCallback(() => {
    setWindows((prev) => {
      const entries = Object.entries(prev)
      if (entries.length === 0) return prev
      const next = { ...prev }
      let cascadeIndex = 0
      entries.forEach(([id, win]) => {
        if (win.isClosing) return
        const app = appsById[id]
        const geometry = getClampedGeometry(app?.defaultSize ?? win.size, cascadeIndex)
        cascadeIndex += 1
        const nextZIndex = nextZ(next)
        next[id] = {
          ...win,
          isMinimized: false,
          isMaximized: geometry.isMaximized,
          position: { x: geometry.x, y: geometry.y },
          size: { width: geometry.width, height: geometry.height },
          restoreBounds: null,
          zIndex: nextZIndex,
        }
      })
      return next
    })
  }, [appsById, nextZ])

  const tileWindows = useCallback(() => {
    setWindows((prev) => {
      const activeEntries = Object.entries(prev).filter(([, win]) => !win.isClosing)
      const count = activeEntries.length
      if (count === 0) return prev

      const vw = typeof window !== 'undefined' ? window.innerWidth : 1440
      const vh = typeof window !== 'undefined' ? window.innerHeight : 900
      const gap = 12
      const top = MENU_BAR_HEIGHT + 8
      const usableWidth = Math.max(300, vw - VIEWPORT_PADDING * 2)
      const usableHeight = Math.max(260, vh - top - DOCK_SAFE_HEIGHT)

      const cols = count === 1 || vw < 768 ? 1 : Math.ceil(Math.sqrt(count))
      const rows = Math.ceil(count / cols)
      const tileWidth = Math.floor((usableWidth - gap * (cols - 1)) / cols)
      const tileHeight = Math.floor((usableHeight - gap * (rows - 1)) / rows)

      const next = { ...prev }
      activeEntries.forEach(([id, win], index) => {
        const row = Math.floor(index / cols)
        const col = index % cols
        const itemsInRow = row === rows - 1 ? count - row * cols : cols
        const rowWidth = itemsInRow * tileWidth + (itemsInRow - 1) * gap
        const rowStartX = VIEWPORT_PADDING + Math.round((usableWidth - rowWidth) / 2)

        const x = rowStartX + col * (tileWidth + gap)
        const y = top + row * (tileHeight + gap)

        const nextZIndex = nextZ(next)
        next[id] = {
          ...win,
          isMinimized: false,
          isMaximized: false,
          position: { x, y },
          size: { width: Math.max(260, tileWidth), height: Math.max(220, tileHeight) },
          restoreBounds: null,
          zIndex: nextZIndex,
        }
      })
      return next
    })
  }, [nextZ])

  const windowList = useMemo(() => Object.values(windows), [windows])
  const activeWindowId = useMemo(() => getHighestVisibleWindowId(windows), [windows])

  return {
    windows,
    windowList,
    activeWindowId,
    openApp,
    focusWindow,
    requestCloseWindow,
    finishCloseWindow,
    minimizeWindow,
    toggleMaximize,
    moveWindow,
    handleShortcutClick,
    handleDockClick,
    minimizeAll,
    closeAll,
    centerActiveWindow,
    arrangeWindows,
    tileWindows,
  }
}
