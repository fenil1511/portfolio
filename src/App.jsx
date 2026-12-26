import { useCallback, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { APPLICATIONS_BY_ID, CORE_APPLICATIONS } from './applications/registry'
import { PROJECTS } from './data/portfolioData'
import {
  DEFAULT_WALLPAPER_ID,
  WALLPAPER_STORAGE_KEY,
  WALLPAPERS,
  getWallpaperById,
} from './data/wallpapers'
import { Desktop } from './components/Desktop/Desktop'
import { Spotlight } from './components/Desktop/Spotlight'
import { Dock } from './components/Dock/Dock'
import { MenuBar } from './components/MenuBar/MenuBar'
import { Preloader } from './components/Preloader/Preloader'
import { Window } from './components/Window/Window'
import { useWindowManager } from './hooks/useWindowManager'

const WIDGETS_STORAGE_KEY = 'fenil-desktop-widgets-visible-v1'

function loadInitialWallpaper() {
  if (typeof window === 'undefined') return DEFAULT_WALLPAPER_ID
  try {
    const saved = window.localStorage.getItem(WALLPAPER_STORAGE_KEY)
    return saved ? getWallpaperById(saved).id : DEFAULT_WALLPAPER_ID
  } catch {
    return DEFAULT_WALLPAPER_ID
  }
}

function loadInitialWidgetsVisible() {
  if (typeof window === 'undefined') return true
  try {
    const saved = window.localStorage.getItem(WIDGETS_STORAGE_KEY)
    return saved === null ? true : saved === 'true'
  } catch {
    return true
  }
}

export default function App() {
  const {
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
  } = useWindowManager(APPLICATIONS_BY_ID)

  const [spotlightOpen, setSpotlightOpen] = useState(false)
  const [ambientGlow, setAmbientGlow] = useState(true)
  const [showWidgets, setShowWidgets] = useState(loadInitialWidgetsVisible)
  const [aboutOSOpen, setAboutOSOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [wallpaperId, setWallpaperId] = useState(loadInitialWallpaper)
  const [preloaderVisible, setPreloaderVisible] = useState(true)
  const [desktopReady, setDesktopReady] = useState(false)

  const handleRevealStart = useCallback(() => setDesktopReady(true), [])
  const handlePreloaderComplete = useCallback(() => setPreloaderVisible(false), [])

  const handleToggleSpotlight = useCallback(() => setSpotlightOpen((prev) => !prev), [])
  const handleCloseSpotlight = useCallback(() => setSpotlightOpen(false), [])
  const handleToggleAmbientGlow = useCallback(() => setAmbientGlow((prev) => !prev), [])
  const handleToggleWidgets = useCallback(() => {
    setShowWidgets((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(WIDGETS_STORAGE_KEY, String(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }, [])
  const handleOpenAboutOS = useCallback(() => setAboutOSOpen(true), [])
  const handleOpenHelp = useCallback(() => setHelpOpen(true), [])
  const handleSelectWallpaper = useCallback((id) => {
    const valid = getWallpaperById(id).id
    setWallpaperId(valid)
    try {
      window.localStorage.setItem(WALLPAPER_STORAGE_KEY, valid)
    } catch {
      // Ignore storage quota/privacy errors
    }
  }, [])
  const handleCenterActive = useCallback(
    () => centerActiveWindow(activeWindowId),
    [activeWindowId, centerActiveWindow],
  )

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSpotlightOpen((prev) => !prev)
      }
      if (event.key === 'Escape' && aboutOSOpen) {
        setAboutOSOpen(false)
      }
      if (event.key === 'Escape' && helpOpen) {
        setHelpOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [aboutOSOpen, helpOpen])

  const activeApp = activeWindowId ? APPLICATIONS_BY_ID[activeWindowId] : null

  // Move keyboard focus smoothly to the newly active window (or desktop when all windows close)
  // without stealing focus from Spotlight, MenuBar popovers, or the About dialog.
  useEffect(() => {
    if (spotlightOpen || aboutOSOpen || helpOpen) return
    const rafId = window.requestAnimationFrame(() => {
      const activeEl = document.activeElement
      if (activeEl instanceof HTMLElement) {
        if (
          activeEl.closest('[role="menu"]') ||
          activeEl.closest('[aria-label="Spotlight Search"]') ||
          activeEl.closest('[aria-label="About Fenil Patel"]') ||
          activeEl.closest('[aria-label="Navigation & Shortcuts"]')
        ) {
          return
        }
        // If focus is already inside the currently active window, keep it where the user put it
        if (activeWindowId && activeEl.closest(`[data-window-id="${activeWindowId}"]`)) {
          return
        }
        // If user is intentionally navigating the dock or desktop shortcuts, do not yank focus
        if (
          !activeEl.closest('[data-window-id]') &&
          (activeEl.closest('[aria-label="Application dock"]') ||
            activeEl.closest('[aria-label="System menu"]'))
        ) {
          return
        }
      }

      if (activeWindowId) {
        const nextWin = document.querySelector(`[data-window-id="${activeWindowId}"]`)
        if (nextWin instanceof HTMLElement && !nextWin.hasAttribute('inert')) {
          nextWin.focus({ preventScroll: true })
          return
        }
      }

      const desktopEl = document.querySelector('[data-desktop-root]')
      if (desktopEl instanceof HTMLElement && activeEl instanceof HTMLElement && activeEl.closest('[data-window-id]')) {
        desktopEl.focus({ preventScroll: true })
      }
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [activeWindowId, spotlightOpen, aboutOSOpen, helpOpen])
  const openWindowsMenuItems = windowList
    .filter((win) => win.isOpen && !win.isClosing)
    .map((win) => ({
      id: win.id,
      title: APPLICATIONS_BY_ID[win.id]?.title ?? win.id,
      isMinimized: win.isMinimized,
    }))
  const hasVisibleWindow = windowList.some(
    (win) => win.isOpen && !win.isMinimized && !win.isClosing,
  )

  const activeWallpaperImage = getWallpaperById(wallpaperId).image

  return (
    <>
    <Desktop
      ambientGlow={ambientGlow}
      showWidgets={showWidgets}
      startupReady={desktopReady}
      wallpaperId={wallpaperId}
      hasOpenWindows={hasVisibleWindow}
      onShortcutClick={handleShortcutClick}
      onArrangeWindows={arrangeWindows}
      onToggleAmbientGlow={handleToggleAmbientGlow}
      onToggleWidgets={handleToggleWidgets}
      onResetDesktop={closeAll}
    >
      <MenuBar
        apps={CORE_APPLICATIONS}
        openWindows={openWindowsMenuItems}
        activeApp={activeApp}
        openCount={openWindowsMenuItems.length}
        ambientGlow={ambientGlow}
        showWidgets={showWidgets}
        wallpapers={WALLPAPERS}
        wallpaperId={wallpaperId}
        onSelectWallpaper={handleSelectWallpaper}
        onOpenApp={openApp}
        onToggleSpotlight={handleToggleSpotlight}
        onToggleAmbientGlow={handleToggleAmbientGlow}
        onToggleWidgets={handleToggleWidgets}
        onArrangeWindows={arrangeWindows}
        onTileWindows={tileWindows}
        onCenterActive={handleCenterActive}
        onMinimizeAll={minimizeAll}
        onCloseAll={closeAll}
        onOpenAboutOS={handleOpenAboutOS}
        onOpenHelp={handleOpenHelp}
      />

      {windowList.map((win) => {
        const app = APPLICATIONS_BY_ID[win.id]
        if (!app) return null
        return (
          <Window
            key={win.id}
            app={app}
            windowState={win}
            isFocused={activeWindowId === win.id}
            onFocus={focusWindow}
            onOpenApp={openApp}
            onRequestClose={requestCloseWindow}
            onCloseComplete={finishCloseWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onMove={moveWindow}
          />
        )
      })}

      <Dock
        apps={CORE_APPLICATIONS}
        windows={windows}
        activeWindowId={activeWindowId}
        onDockClick={handleDockClick}
      />

      {spotlightOpen && (
        <Spotlight
          apps={CORE_APPLICATIONS}
          projects={PROJECTS}
          onClose={handleCloseSpotlight}
          onSelectApp={openApp}
        />
      )}

      {aboutOSOpen && (
        <div
          className="fixed inset-0 z-[980] flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-[4px]"
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) setAboutOSOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-label="About Fenil Patel"
            className="glass-popover relative w-full max-w-sm rounded-2xl p-6 text-center text-slate-100"
          >
            <button
              type="button"
              onClick={() => setAboutOSOpen(false)}
              aria-label="Close About dialog"
              className="absolute right-3.5 top-3.5 rounded-full p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-xl font-semibold tracking-tight text-[#F1F5F9]">Fenil Patel</h2>
            <p className="mt-1 text-xs font-medium uppercase tracking-widest text-[#94A3B8]">
              Data Analyst | SQL • Python • Power BI • Excel
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
              Interactive macOS-inspired portfolio highlighting data cleaning, analysis, and
              dashboard projects using SQL, Python, Pandas, Excel, and Power BI.
            </p>

            <div className="surface-card mt-5 grid grid-cols-2 gap-2 rounded-xl p-3 text-left text-xs">
              <div>
                <div className="text-[#94A3B8]">Primary Tools</div>
                <div className="font-medium text-[#F1F5F9]">SQL, Python, Power BI</div>
              </div>
              <div>
                <div className="text-[#94A3B8]">Focus</div>
                <div className="font-medium text-[#F1F5F9]">Data Analytics</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {helpOpen && (
        <div
          className="fixed inset-0 z-[980] flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-[4px]"
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) setHelpOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-label="Navigation & Shortcuts"
            className="glass-popover relative w-full max-w-md rounded-2xl p-6 text-slate-100"
          >
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              aria-label="Close Navigation guide"
              className="absolute right-3.5 top-3.5 rounded-full p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-lg font-semibold tracking-tight text-[#F1F5F9]">
              Navigation &amp; Shortcuts
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Explore Fenil Patel&apos;s portfolio like a macOS desktop.
            </p>

            <div className="surface-card mt-4 space-y-2.5 rounded-xl p-4 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#CBD5E1]">Open Spotlight Search</span>
                <kbd className="rounded border border-white/12 bg-[#0E111A] px-2 py-0.5 font-mono text-[10.5px] text-[#F1F5F9]">
                  Ctrl / &#8984; + K
                </kbd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#CBD5E1]">Navigate Spotlight results</span>
                <kbd className="rounded border border-white/12 bg-[#0E111A] px-2 py-0.5 font-mono text-[10.5px] text-[#F1F5F9]">
                  &uarr; / &darr; + Enter
                </kbd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#CBD5E1]">Close menus &amp; dialogs</span>
                <kbd className="rounded border border-white/12 bg-[#0E111A] px-2 py-0.5 font-mono text-[10.5px] text-[#F1F5F9]">
                  Esc
                </kbd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#CBD5E1]">Arrange open windows</span>
                <span className="text-[#94A3B8]">Window &rarr; Cascade / Tile</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#CBD5E1]">Toggle desktop widgets</span>
                <span className="text-[#94A3B8]">View &rarr; Desktop Widgets</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#CBD5E1]">Reposition desktop folders</span>
                <span className="text-[#94A3B8]">Drag &amp; drop (snap to grid)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Desktop>

    {preloaderVisible && (
      <Preloader
        wallpaperImage={activeWallpaperImage}
        onRevealStart={handleRevealStart}
        onComplete={handlePreloaderComplete}
      />
    )}
    </>
  )
}
