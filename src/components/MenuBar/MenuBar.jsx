import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  Check,
  Columns2,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  LayoutGrid,
  Mail,
  MinusSquare,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { useClock } from '../../hooks/useClock'

const EMAIL_ADDRESS = 'fenil.patel0706@gmail.com'

export function MenuBar({
  apps,
  openWindows = [],
  activeApp,
  openCount,
  ambientGlow,
  showWidgets = false,
  wallpapers = [],
  wallpaperId,
  onSelectWallpaper,
  onOpenApp,
  onToggleSpotlight,
  onToggleAmbientGlow,
  onToggleWidgets,
  onArrangeWindows,
  onTileWindows,
  onCenterActive,
  onMinimizeAll,
  onCloseAll,
  onOpenAboutOS,
  onOpenHelp,
}) {
  const clock = useClock()
  const [openMenu, setOpenMenu] = useState(null)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const navRef = useRef(null)
  const copyTimerRef = useRef(null)

  useEffect(() => {
    if (!openMenu) return undefined
    const handlePointerDown = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenMenu(null)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [openMenu])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const runAction = (fn) => {
    setOpenMenu(null)
    if (typeof fn === 'function') fn()
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS)
      setCopiedEmail(true)
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800)
    } catch {
      // Clipboard blocked in restricted context
    }
    setOpenMenu(null)
  }

  const menuButtonClass = (key, visibilityClass = 'hidden md:inline-flex') =>
    `${visibilityClass} rounded-md px-2 py-1 transition-colors ${
      openMenu === key ? 'bg-white/18 text-white' : 'text-slate-200/85 hover:bg-white/10 hover:text-white'
    }`

  return (
    <header
      data-startup-menubar
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      className="glass-menubar fixed inset-x-0 top-0 z-[900] flex min-h-8 items-center justify-between px-2.5 text-[12.5px] font-medium text-slate-100/95 sm:px-4"
    >
      <nav ref={navRef} className="relative flex items-center gap-0.5 sm:gap-1" aria-label="System menu">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === 'system' ? null : 'system'))}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors ${
              openMenu === 'system' ? 'bg-white/18 text-white' : 'hover:bg-white/10'
            }`}
            aria-expanded={openMenu === 'system'}
            aria-haspopup="menu"
            aria-label="Portfolio system menu"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-3.5 w-3.5 fill-current text-slate-100"
              aria-hidden="true"
            >
              <path d="M10 2.2 17 6.2v7.6l-7 4-7-4V6.2l7-4Zm0 2.1L5 7.15l5 2.85 5-2.85L10 4.3Zm-5.5 4.4v4.15l4.75 2.7v-4.15l-4.75-2.7Zm11 0-4.75 2.7v4.15l4.75-2.7V8.7Z" />
            </svg>
            <span className="font-semibold tracking-tight">Fenil Patel</span>
          </button>

          {/* System / Apple-style Portfolio Menu */}
          {openMenu === 'system' && (
            <div
              role="menu"
              className="glass-popover menu-popover-in absolute left-0 top-9 w-56 rounded-xl p-1.5 text-[12.5px] text-slate-100"
            >
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onOpenAboutOS)}
              className="menu-item"
            >
              <Info className="h-3.5 w-3.5 text-sky-300" />
              <span>About Portfolio</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onToggleSpotlight)}
              className="menu-item justify-between"
            >
              <span className="flex items-center gap-2.5">
                <Search className="h-3.5 w-3.5 text-slate-300" />
                <span>Quick Launch</span>
              </span>
              <span className="font-mono text-[10px] text-[#94A3B8]">&#8984;K</span>
            </button>
            <div className="my-1 h-px bg-white/10" />
            {onToggleWidgets && (
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(onToggleWidgets)}
                className="menu-item"
              >
                {showWidgets ? (
                  <EyeOff className="h-3.5 w-3.5 text-indigo-300" />
                ) : (
                  <Eye className="h-3.5 w-3.5 text-indigo-300" />
                )}
                <span>{showWidgets ? 'Hide Desktop Widgets' : 'Show Desktop Widgets'}</span>
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onToggleAmbientGlow)}
              className="menu-item"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-300" />
              <span>{ambientGlow ? 'Disable Ambient Glow' : 'Enable Ambient Glow'}</span>
            </button>
            <div className="my-1 h-px bg-white/10" />
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onArrangeWindows)}
              disabled={openCount === 0}
              className="menu-item disabled:cursor-not-allowed disabled:opacity-40"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-slate-300" />
              <span>Cascade Open Windows</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onCloseAll)}
              disabled={openCount === 0}
              className="menu-item text-rose-200 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <XCircle className="h-3.5 w-3.5 text-rose-300" />
              <span>Close All Windows</span>
            </button>

            {/* Mobile-only quick access to Apps, Wallpapers & Help since top menu buttons hide <768px */}
            <div className="md:hidden">
              <div className="my-1 h-px bg-white/10" />
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Applications
              </div>
              {apps.map((app) => {
                const Icon = app.icon
                return (
                  <button
                    key={app.id}
                    type="button"
                    role="menuitem"
                    onClick={() => runAction(() => onOpenApp(app.id))}
                    className="menu-item py-2"
                  >
                    <Icon className="h-3.5 w-3.5" style={{ color: app.accent }} />
                    <span>{app.title}</span>
                  </button>
                )
              })}

              {wallpapers.length > 0 && onSelectWallpaper && (
                <>
                  <div className="my-1 h-px bg-white/10" />
                  <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Wallpaper
                  </div>
                  {wallpapers.map((wp) => {
                    const isSelected = wp.id === wallpaperId
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isSelected}
                        onClick={() => runAction(() => onSelectWallpaper(wp.id))}
                        className={`menu-item justify-between py-2 ${
                          isSelected ? 'bg-[#38BDF8]/12 text-[#F1F5F9]' : ''
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 rounded-[4px] border border-white/20"
                            style={{ background: wp.swatch }}
                          />
                          <span className="truncate">{wp.name}</span>
                        </span>
                        {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />}
                      </button>
                    )
                  })}
                </>
              )}

              {onOpenHelp && (
                <>
                  <div className="my-1 h-px bg-white/10" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => runAction(onOpenHelp)}
                    className="menu-item py-2"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-sky-300" />
                    <span>Portfolio Guide</span>
                  </button>
                </>
              )}
            </div>
              </div>
          )}
        </div>

        <span className="hidden max-w-[160px] truncate px-2 py-1 font-semibold text-white/95 sm:inline">
          {activeApp ? activeApp.title : 'Desktop'}
        </span>

        {/* File Menu — portfolio navigation actions */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === 'file' ? null : 'file'))}
            className={menuButtonClass('file', 'inline-flex')}
            aria-expanded={openMenu === 'file'}
            aria-haspopup="menu"
          >
            File
          </button>
          {openMenu === 'file' && (
            <div
              role="menu"
              className="glass-popover menu-popover-in absolute left-0 top-9 w-56 rounded-xl p-1.5 text-[12.5px] text-slate-100"
            >
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              Open Application
            </div>
            {apps.map((app) => {
              const Icon = app.icon
              return (
                <button
                  key={app.id}
                  type="button"
                  role="menuitem"
                  onClick={() => runAction(() => onOpenApp(app.id))}
                  className="menu-item"
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: app.accent }} />
                  <span>{app.title}</span>
                </button>
              )
            })}
            </div>
          )}
        </div>

        {/* Edit Menu — Spotlight & quick actions */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === 'edit' ? null : 'edit'))}
            className={menuButtonClass('edit', 'inline-flex')}
            aria-expanded={openMenu === 'edit'}
            aria-haspopup="menu"
          >
            Edit
          </button>
          {openMenu === 'edit' && (
            <div
              role="menu"
              className="glass-popover menu-popover-in absolute left-0 top-9 w-56 rounded-xl p-1.5 text-[12.5px] text-slate-100"
            >
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onToggleSpotlight)}
              className="menu-item justify-between"
            >
              <span className="flex items-center gap-2.5">
                <Search className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>Find / Spotlight</span>
              </span>
              <span className="font-mono text-[10px] text-[#94A3B8]">&#8984;K</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={handleCopyEmail}
              className="menu-item"
            >
              {copiedEmail ? (
                <Check className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-slate-300" />
              )}
              <span>{copiedEmail ? 'Email Copied' : 'Copy Contact Email'}</span>
            </button>
            <div className="my-1 h-px bg-white/10" />
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onCloseAll)}
              disabled={openCount === 0}
              className="menu-item disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-300" />
              <span>Reset Open Windows</span>
            </button>
            </div>
          )}
        </div>

        {/* View Menu — desktop & layout controls */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === 'view' ? null : 'view'))}
            className={menuButtonClass('view', 'inline-flex')}
            aria-expanded={openMenu === 'view'}
            aria-haspopup="menu"
          >
            View
          </button>
          {openMenu === 'view' && (
            <div
              role="menu"
              className="glass-popover menu-popover-in absolute left-0 top-9 w-60 rounded-xl p-1.5 text-[12.5px] text-slate-100"
            >
            {onToggleWidgets && (
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(onToggleWidgets)}
                className="menu-item justify-between"
              >
                <span className="flex items-center gap-2.5">
                  {showWidgets ? (
                    <Eye className="h-3.5 w-3.5 text-[#38BDF8]" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <span>Desktop Widgets</span>
                </span>
                {showWidgets && <Check className="h-3.5 w-3.5 text-[#38BDF8]" />}
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onToggleAmbientGlow)}
              className="menu-item justify-between"
            >
              <span className="flex items-center gap-2.5">
                <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                <span>Ambient Glow</span>
              </span>
              {ambientGlow && <Check className="h-3.5 w-3.5 text-[#38BDF8]" />}
            </button>

            <div className="my-1 h-px bg-white/10" />
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onArrangeWindows)}
              disabled={openCount === 0}
              className="menu-item disabled:cursor-not-allowed disabled:opacity-40"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-slate-300" />
              <span>Cascade Windows</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onTileWindows)}
              disabled={openCount === 0}
              className="menu-item disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Columns2 className="h-3.5 w-3.5 text-teal-300" />
              <span>Tile Windows</span>
            </button>

            {wallpapers.length > 0 && onSelectWallpaper && (
              <>
                <div className="my-1 h-px bg-white/10" />
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Wallpaper
                </div>
                {wallpapers.map((wp) => {
                  const isSelected = wp.id === wallpaperId
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      onClick={() => runAction(() => onSelectWallpaper(wp.id))}
                      className={`menu-item justify-between ${
                        isSelected ? 'bg-[#38BDF8]/12 text-[#F1F5F9]' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 rounded-[4px] border border-white/20"
                          style={{ background: wp.swatch }}
                        />
                        <span className="truncate">{wp.name}</span>
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />}
                    </button>
                  )
                })}
              </>
            )}
            </div>
          )}
        </div>

        {/* Window Menu — layout & active window list */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === 'window' ? null : 'window'))}
            className={menuButtonClass('window', 'inline-flex')}
            aria-expanded={openMenu === 'window'}
            aria-haspopup="menu"
          >
            Window
          </button>
          {openMenu === 'window' && (
            <div
              role="menu"
              className="glass-popover menu-popover-in absolute left-0 top-9 w-60 rounded-xl p-1.5 text-[12.5px] text-slate-100"
            >
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onCenterActive)}
              disabled={!activeApp}
              className="menu-item disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Activity className="h-3.5 w-3.5 text-sky-300" />
              <span>Center Active Window</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onArrangeWindows)}
              disabled={openCount === 0}
              className="menu-item disabled:cursor-not-allowed disabled:opacity-40"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-slate-300" />
              <span>Cascade Windows</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onTileWindows)}
              disabled={openCount === 0}
              className="menu-item disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Columns2 className="h-3.5 w-3.5 text-teal-300" />
              <span>Tile Windows</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onMinimizeAll)}
              disabled={openCount === 0}
              className="menu-item disabled:cursor-not-allowed disabled:opacity-40"
            >
              <MinusSquare className="h-3.5 w-3.5 text-amber-300" />
              <span>Minimize All Windows</span>
            </button>
            <div className="my-1 h-px bg-white/10" />
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onCloseAll)}
              disabled={openCount === 0}
              className="menu-item text-rose-200 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <XCircle className="h-3.5 w-3.5 text-rose-300" />
              <span>Close All Windows</span>
            </button>

            {openWindows.length > 0 && (
              <>
                <div className="my-1 h-px bg-white/10" />
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Open Windows
                </div>
                {openWindows.map((win) => {
                  const isFocused = activeApp?.id === win.id
                  return (
                    <button
                      key={win.id}
                      type="button"
                      role="menuitem"
                      onClick={() => runAction(() => onOpenApp(win.id))}
                      className={`menu-item justify-between ${
                        isFocused ? 'bg-[#38BDF8]/12 text-[#F1F5F9]' : ''
                      }`}
                    >
                      <span className="truncate">{win.title}</span>
                      {isFocused ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                      ) : win.isMinimized ? (
                        <span className="shrink-0 text-[10px] text-[#94A3B8]">Min</span>
                      ) : null}
                    </button>
                  )
                })}
              </>
            )}
            </div>
          )}
        </div>

        {/* Help Menu — portfolio navigation & shortcuts */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === 'help' ? null : 'help'))}
            className={menuButtonClass('help', 'inline-flex')}
            aria-expanded={openMenu === 'help'}
            aria-haspopup="menu"
          >
            Help
          </button>
          {openMenu === 'help' && (
            <div
              role="menu"
              className="glass-popover menu-popover-in absolute left-0 top-9 w-56 rounded-xl p-1.5 text-[12.5px] text-slate-100"
            >
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onOpenHelp ?? onOpenAboutOS)}
              className="menu-item"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Navigation &amp; Shortcuts</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(onOpenAboutOS)}
              className="menu-item"
            >
              <Info className="h-3.5 w-3.5 text-slate-300" />
              <span>About This Portfolio</span>
            </button>
            <div className="my-1 h-px bg-white/10" />
            <button
              type="button"
              role="menuitem"
              onClick={() => runAction(() => onOpenApp('contact'))}
              className="menu-item"
            >
              <Mail className="h-3.5 w-3.5 text-emerald-300" />
              <span>Get in Touch</span>
            </button>
            </div>
          )}
        </div>
      </nav>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={onToggleSpotlight}
          className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-slate-200/90 transition-colors hover:bg-white/10 hover:text-white"
          title="Spotlight Search (Ctrl/Cmd + K)"
          aria-label="Open Spotlight Search"
        >
          <Search className="h-3.5 w-3.5" strokeWidth={2} />
        </button>

        <div
          className="flex items-center gap-2 whitespace-nowrap rounded-md bg-white/[0.06] px-2 py-0.5 tabular-nums text-[12px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]"
          aria-label={`${clock.fullDate}, ${clock.time}`}
        >
          <span className="hidden text-slate-100/95 sm:inline">{clock.menuDate}</span>
          <span className="text-white">{clock.time}</span>
        </div>
      </div>
    </header>
  )
}
