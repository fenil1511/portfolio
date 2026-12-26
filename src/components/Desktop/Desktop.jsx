import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { Award, Briefcase, Eye, EyeOff, FolderKanban, GraduationCap, LayoutGrid, RefreshCw, Sparkles } from 'lucide-react'
import { getWallpaperById } from '../../data/wallpapers'
import { GitHubIcon } from '../../applications/GitHub/GitHubIcon'
import { FolderIcon } from '../Icons/FolderIcon'
import { LinkedInIcon, WhatsAppIcon } from '../Icons/SocialIcons'
import { DesktopWidgets } from './DesktopWidgets'
import { CERTIFICATES } from '../../data/certificatesData'
import { EXPERIENCE, PROFILE, PROJECTS, SOCIAL_LINKS } from '../../data/portfolioData'
import { useClock } from '../../hooks/useClock'

const DESKTOP_FOLDERS = [
  {
    id: 'projects',
    label: 'Projects',
    accent: 'steelblue',
    icon: FolderKanban,
    previewTitle: 'Projects',
    previewLines: ['90%', '72%', '84%'],
    badgeCount: PROJECTS.length,
  },
  {
    id: 'experience',
    label: 'Experience',
    accent: 'steelblue',
    icon: Briefcase,
    previewTitle: 'Career',
    previewLines: ['86%', '68%', '56%'],
    badgeCount: EXPERIENCE.roles.length,
  },
  {
    id: 'certificates',
    label: 'Certificates',
    accent: 'steelblue',
    icon: Award,
    previewTitle: 'Certs',
    previewLines: ['92%', '66%', '78%'],
    badgeCount: CERTIFICATES.length,
  },
  {
    id: 'education',
    label: 'Education',
    accent: 'steelblue',
    icon: GraduationCap,
    previewTitle: 'Academic',
    previewLines: ['88%', '64%', '76%'],
    badgeCount: 2,
  },
]

const DRAG_THRESHOLD = 5

const SHORTCUT_IDS = [
  'projects',
  'experience',
  'certificates',
  'education',
  'github',
  'linkedin',
  'whatsapp',
]

function getInitialCells(metrics) {
  const rightCol = Math.max(1, metrics.cols - 1)
  const bottomRow = Math.max(3, metrics.rows - 1)
  return {
    projects: { col: 0, row: 0 },
    experience: { col: 0, row: 1 },
    certificates: { col: 0, row: 2 },
    education: { col: 0, row: 3 },
    github: { col: rightCol, row: bottomRow - 2 },
    linkedin: { col: rightCol, row: bottomRow - 1 },
    whatsapp: { col: rightCol, row: bottomRow },
  }
}

function getGridMetrics(vw, vh) {
  const isCompact = vw < 640
  const cellW = isCompact ? 110 : 128
  const cellH = isCompact ? 96 : 108
  // Single source of truth for symmetrical left and right desktop edge spacing
  const edgeMargin = isCompact ? 10 : 24
  const originX = edgeMargin
  const rightSafe = edgeMargin
  const originY = isCompact ? 46 : 52
  const bottomSafe = isCompact ? 116 : 122

  const cols = Math.max(2, Math.floor((vw - originX - rightSafe) / cellW))
  const rows = Math.max(4, Math.floor((vh - originY - bottomSafe) / cellH))

  return { cols, rows, cellW, cellH, originX, originY, rightSafe, edgeMargin, vw }
}

function cellToPixel(cell, metrics) {
  const isRightAligned = cell.col === metrics.cols - 1 && metrics.cols >= 2
  const x = isRightAligned
    ? metrics.vw - metrics.edgeMargin - metrics.cellW
    : metrics.originX + cell.col * metrics.cellW
  return {
    x,
    y: metrics.originY + cell.row * metrics.cellH,
  }
}

function cellKey(col, row) {
  return `${col}:${row}`
}

function findNearestAvailableCell(targetCol, targetRow, occupiedKeys, metrics) {
  const clampedCol = Math.max(0, Math.min(targetCol, metrics.cols - 1))
  const clampedRow = Math.max(0, Math.min(targetRow, metrics.rows - 1))

  if (!occupiedKeys.has(cellKey(clampedCol, clampedRow))) {
    return { col: clampedCol, row: clampedRow }
  }

  let bestCell = { col: clampedCol, row: clampedRow }
  let bestDist = Infinity

  for (let row = 0; row < metrics.rows; row += 1) {
    for (let col = 0; col < metrics.cols; col += 1) {
      if (occupiedKeys.has(cellKey(col, row))) continue
      const dist = Math.hypot(col - clampedCol, row - clampedRow)
      if (dist < bestDist) {
        bestDist = dist
        bestCell = { col, row }
      }
    }
  }

  return bestCell
}

function pixelToNearestCell(x, y, metrics) {
  const rightEdgeStart = metrics.vw - metrics.edgeMargin - metrics.cellW * 1.5
  const col =
    x >= rightEdgeStart && metrics.cols >= 2
      ? metrics.cols - 1
      : Math.round((x - metrics.originX) / metrics.cellW)
  const row = Math.round((y - metrics.originY) / metrics.cellH)
  return {
    col: Math.max(0, Math.min(col, metrics.cols - 1)),
    row: Math.max(0, Math.min(row, metrics.rows - 1)),
  }
}

function clampDragPixel(x, y, metrics) {
  const maxX = Math.max(metrics.edgeMargin, metrics.vw - metrics.cellW - metrics.edgeMargin)
  const maxY = Math.max(metrics.originY, window.innerHeight - metrics.cellH - 108)
  return {
    x: Math.max(metrics.edgeMargin, Math.min(Math.round(x), maxX)),
    y: Math.max(40, Math.min(Math.round(y), maxY)),
  }
}

function resolveAllCells(cells, metrics) {
  const occupied = new Set()
  const resolved = {}
  const defaults = getInitialCells(metrics)

  SHORTCUT_IDS.forEach((id) => {
    const desired = cells[id] ?? defaults[id]
    const nextCell = findNearestAvailableCell(desired.col, desired.row, occupied, metrics)
    occupied.add(cellKey(nextCell.col, nextCell.row))
    resolved[id] = nextCell
  })

  return resolved
}

function DesktopShortcut({
  id,
  label,
  href = null,
  position,
  cellWidth,
  isSelected,
  isDragging,
  isDimmed,
  disableIconHoverScale = false,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd,
  onOpen,
  children,
}) {
  const dragRef = useRef(null)
  const suppressNextClickRef = useRef(false)

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    event.stopPropagation()
    onSelect(id)
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
      hasMoved: false,
    }
  }

  const handlePointerMove = (event) => {
    const state = dragRef.current
    if (!state || state.pointerId !== event.pointerId) return

    const dx = event.clientX - state.startX
    const dy = event.clientY - state.startY
    if (!state.hasMoved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      state.hasMoved = true
      onDragStart(id)
    }

    if (state.hasMoved) {
      onDragMove(id, { x: state.originX + dx, y: state.originY + dy })
    }
  }

  const finishPointer = (event, cancelled = false) => {
    const state = dragRef.current
    if (!state || state.pointerId !== event.pointerId) return
    const wasDragged = state.hasMoved
    const finalPos = {
      x: state.originX + (event.clientX - state.startX),
      y: state.originY + (event.clientY - state.startY),
    }
    dragRef.current = null

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (wasDragged) {
      suppressNextClickRef.current = true
      onDragEnd(id, cancelled ? null : finalPos)
    } else if (!cancelled && !href) {
      onOpen?.(id, `desktop-${id}`)
    }
  }

  const handleLinkClick = (event) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false
      event.preventDefault()
      return
    }
    event.stopPropagation()
  }

  const handleKeyDown = (event) => {
    if (href) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onOpen?.(id, `desktop-${id}`)
    }
  }

  const sharedClassName = `group fixed flex touch-none flex-col items-center gap-1.5 rounded-xl px-1.5 py-2 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/65 ${
    isDragging
      ? 'z-[8] scale-[1.06] cursor-grabbing opacity-95 transition-opacity duration-150'
      : isSelected
        ? 'z-[6] cursor-grab transition-[left,top,opacity,transform] duration-200 ease-out'
        : 'z-[5] cursor-grab transition-[left,top,opacity,transform] duration-200 ease-out'
  } ${isDimmed && !isDragging && !isSelected ? 'opacity-65 hover:opacity-100' : 'opacity-100'}`

  const innerContent = (
    <>
      <div
        className={`pointer-events-none flex h-14 w-16 items-center justify-center overflow-visible transition-transform duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
          isDragging
            ? 'scale-[1.03]'
            : disableIconHoverScale
              ? ''
              : 'group-hover:-translate-y-0.5 group-hover:scale-[1.04]'
        }`}
      >
        {children}
      </div>
      <span
        className={`pointer-events-none whitespace-nowrap px-1 py-0.5 text-[12px] font-medium leading-tight tracking-[0.01em] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] transition-colors ${
          isSelected || isDragging ? 'text-white' : 'text-[#F1F5F9]/95 group-hover:text-white'
        }`}
      >
        {label}
      </span>
    </>
  )

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        draggable={false}
        data-startup-item
        data-launch-origin={`desktop-${id}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishPointer(event, false)}
        onPointerCancel={(event) => finishPointer(event, true)}
        onClick={handleLinkClick}
        aria-label={`Open ${label}`}
        style={{
          left: position.x,
          top: position.y,
          width: cellWidth,
        }}
        className={sharedClassName}
      >
        {innerContent}
      </a>
    )
  }

  return (
    <button
      type="button"
      data-startup-item
      data-launch-origin={`desktop-${id}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishPointer(event, false)}
      onPointerCancel={(event) => finishPointer(event, true)}
      onKeyDown={handleKeyDown}
      aria-label={`Open ${label}`}
      style={{
        left: position.x,
        top: position.y,
        width: cellWidth,
      }}
      className={sharedClassName}
    >
      {innerContent}
    </button>
  )
}

export function Desktop({
  children,
  ambientGlow,
  showWidgets = false,
  startupReady = true,
  wallpaperId,
  hasOpenWindows,
  onShortcutClick,
  onArrangeWindows,
  onToggleAmbientGlow,
  onToggleWidgets,
  onResetDesktop,
}) {
  const clock = useClock()
  const activeWallpaper = useMemo(() => getWallpaperById(wallpaperId), [wallpaperId])
  const orbOneRef = useRef(null)
  const orbTwoRef = useRef(null)
  const orbThreeRef = useRef(null)
  const desktopRef = useRef(null)
  const wallpaperRef = useRef(null)
  const menuRef = useRef(null)
  const hasPlayedStartupRef = useRef(false)
  const [contextMenu, setContextMenu] = useState(null)
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }))
  const gridMetrics = useMemo(
    () => getGridMetrics(viewport.width, viewport.height),
    [viewport.height, viewport.width],
  )
  const [shortcutCells, setShortcutCells] = useState(() =>
    resolveAllCells(getInitialCells(gridMetrics), gridMetrics),
  )
  const [dragState, setDragState] = useState(null) // { id, pos, targetCell }
  const [selectedShortcutId, setSelectedShortcutId] = useState(null)

  useEffect(() => {
    const handleResize = () => {
      const nextViewport = { width: window.innerWidth, height: window.innerHeight }
      const nextMetrics = getGridMetrics(nextViewport.width, nextViewport.height)
      setViewport(nextViewport)
      setShortcutCells((prev) => resolveAllCells(prev, nextMetrics))
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Subtle, one-time startup reveal choreography — waits for preloader readiness so there is zero conflict
  useLayoutEffect(() => {
    if (!startupReady || hasPlayedStartupRef.current) return undefined
    hasPlayedStartupRef.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const root = desktopRef.current
    if (!root) return undefined

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      const menuBars = Array.from(root.querySelectorAll('[data-startup-menubar]')).filter(Boolean)
      const heroes = Array.from(root.querySelectorAll('[data-startup-hero]')).filter(Boolean)
      const items = Array.from(root.querySelectorAll('[data-startup-item]')).filter(Boolean)
      const docks = Array.from(root.querySelectorAll('[data-startup-dock]')).filter(Boolean)

      if (wallpaperRef.current) {
        tl.fromTo(
          wallpaperRef.current,
          { opacity: 0.72 },
          { opacity: 1, duration: 0.34, clearProps: 'opacity' },
          0,
        )
      }
      if (menuBars.length > 0) {
        tl.fromTo(
          menuBars,
          { y: -8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.28, clearProps: 'transform,opacity' },
          0.04,
        )
      }
      if (heroes.length > 0) {
        tl.fromTo(
          heroes,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.34, clearProps: 'transform,opacity' },
          0.08,
        )
      }
      if (items.length > 0) {
        tl.fromTo(
          items,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.3,
            stagger: 0.032,
            clearProps: 'transform,opacity',
          },
          0.12,
        )
      }
      if (docks.length > 0) {
        tl.fromTo(
          docks,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.34, clearProps: 'transform,opacity' },
          0.18,
        )
      }
    }, root)

    return () => ctx.revert()
  }, [startupReady])

  useEffect(() => {
    if (!ambientGlow) return undefined
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    const ctx = gsap.context(() => {
      if (orbOneRef.current) {
        gsap.to(orbOneRef.current, {
          x: 55,
          y: -36,
          scale: 1.08,
          duration: 14,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      }
      if (orbTwoRef.current) {
        gsap.to(orbTwoRef.current, {
          x: -60,
          y: 42,
          scale: 1.12,
          duration: 18,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      }
      if (orbThreeRef.current) {
        gsap.to(orbThreeRef.current, {
          x: 34,
          y: 28,
          scale: 1.05,
          duration: 16,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      }
    }, desktopRef)

    return () => ctx.revert()
  }, [ambientGlow])

  useEffect(() => {
    if (!contextMenu) return undefined
    const close = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setContextMenu(null)
      }
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setContextMenu(null)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [contextMenu])

  const getOccupiedExcept = useCallback(
    (excludedId) => {
      const occupied = new Set()
      SHORTCUT_IDS.forEach((id) => {
        if (id === excludedId) return
        const cell = shortcutCells[id]
        if (cell) occupied.add(cellKey(cell.col, cell.row))
      })
      return occupied
    },
    [shortcutCells],
  )

  const handleDragStart = useCallback(
    (id) => {
      const currentPos = cellToPixel(shortcutCells[id], gridMetrics)
      setDragState({ id, pos: currentPos, targetCell: shortcutCells[id] })
    },
    [gridMetrics, shortcutCells],
  )

  const handleDragMove = useCallback(
    (id, rawPos) => {
      const pos = clampDragPixel(rawPos.x, rawPos.y, gridMetrics)
      const nearest = pixelToNearestCell(pos.x, pos.y, gridMetrics)
      const occupied = getOccupiedExcept(id)
      const targetCell = findNearestAvailableCell(nearest.col, nearest.row, occupied, gridMetrics)
      setDragState({ id, pos, targetCell })
    },
    [getOccupiedExcept, gridMetrics],
  )

  const handleDragEnd = useCallback(
    (id, finalRawPos) => {
      if (finalRawPos) {
        const clamped = clampDragPixel(finalRawPos.x, finalRawPos.y, gridMetrics)
        const nearest = pixelToNearestCell(clamped.x, clamped.y, gridMetrics)
        const occupied = getOccupiedExcept(id)
        const targetCell = findNearestAvailableCell(nearest.col, nearest.row, occupied, gridMetrics)
        setShortcutCells((prev) => ({
          ...prev,
          [id]: targetCell,
        }))
      }
      setDragState(null)
    },
    [getOccupiedExcept, gridMetrics],
  )

  const getShortcutPosition = (id) => {
    if (dragState?.id === id) return dragState.pos
    return cellToPixel(shortcutCells[id], gridMetrics)
  }

  const handleDesktopPointerDown = (event) => {
    if (!event.target.closest('[data-launch-origin^="desktop-"]')) {
      setSelectedShortcutId(null)
    }
  }

  const handleContextMenu = (event) => {
    if (
      event.target.closest('[role="dialog"]') ||
      event.target.closest('nav') ||
      event.target.closest('header') ||
      event.target.closest('[data-launch-origin^="desktop-"]')
    ) {
      return
    }
    event.preventDefault()
    const menuWidth = 210
    const menuHeight = 160
    const x = Math.min(event.clientX, window.innerWidth - menuWidth - 12)
    const y = Math.min(Math.max(event.clientY, 40), window.innerHeight - menuHeight - 104)
    setContextMenu({ x, y })
  }

  const snapPreviewPixel = dragState ? cellToPixel(dragState.targetCell, gridMetrics) : null
  const isMobile = viewport.width < 640

  return (
    <main
      ref={desktopRef}
      data-desktop-root
      tabIndex={-1}
      onPointerDown={handleDesktopPointerDown}
      onContextMenu={handleContextMenu}
      className="relative h-[100dvh] w-screen overflow-hidden select-none bg-[#090B10] focus:outline-none"
    >
      {/* Layer 1: Deep obsidian/charcoal wallpaper preset */}
      <div
        ref={wallpaperRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 scale-[1.02] bg-cover bg-center bg-no-repeat transition-[background-image,opacity] duration-500"
        style={{
          backgroundImage: activeWallpaper.image
            ? `url(${activeWallpaper.image}), ${activeWallpaper.background}`
            : activeWallpaper.background,
          filter: activeWallpaper.image ? 'brightness(0.76) saturate(0.78)' : undefined,
        }}
      />

      {/* Restrained mountain silhouettes for Midnight Peak preset */}
      {activeWallpaper.showPeaks && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] w-full opacity-90"
        >
          <defs>
            <linearGradient id="peak-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(76, 29, 149, 0.24)" />
              <stop offset="100%" stopColor="rgba(14, 17, 26, 0.9)" />
            </linearGradient>
            <linearGradient id="peak-mid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(30, 27, 75, 0.58)" />
              <stop offset="100%" stopColor="rgba(9, 11, 16, 0.96)" />
            </linearGradient>
            <linearGradient id="peak-near" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(15, 20, 34, 0.85)" />
              <stop offset="100%" stopColor="rgba(9, 11, 16, 1)" />
            </linearGradient>
          </defs>
          <path
            d="M0 320 L180 210 L360 285 L590 140 L830 265 L1080 165 L1290 250 L1440 190 L1440 520 L0 520 Z"
            fill="url(#peak-far)"
          />
          <path
            d="M0 370 L240 255 L460 340 L720 215 L980 320 L1220 225 L1440 310 L1440 520 L0 520 Z"
            fill="url(#peak-mid)"
          />
          <path
            d="M0 430 L300 330 L620 415 L920 315 L1210 395 L1440 345 L1440 520 L0 520 Z"
            fill="url(#peak-near)"
          />
        </svg>
      )}

      {/* Subtle ambient atmosphere — softened so highlights don't overpower icons */}
      {ambientGlow && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            ref={orbOneRef}
            className="absolute -left-24 top-[14%] h-[42vw] max-h-[500px] w-[42vw] max-w-[500px] rounded-full bg-indigo-500/[0.06] blur-[130px] will-change-transform"
          />
          <div
            ref={orbTwoRef}
            className="absolute -right-24 top-[24%] h-[44vw] max-h-[540px] w-[44vw] max-w-[540px] rounded-full bg-violet-500/[0.07] blur-[140px] will-change-transform"
          />
          <div
            ref={orbThreeRef}
            className="absolute bottom-[8%] left-[32%] h-[30vw] max-h-[380px] w-[30vw] max-w-[380px] rounded-full bg-sky-500/[0.04] blur-[130px] will-change-transform"
          />
        </div>
      )}

      {/* Dark radial vignette overlay: rgba(10,12,18,0.35) center -> rgba(10,12,18,0.65) edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 72% at 50% 42%, rgba(10, 12, 18, 0.35) 0%, rgba(10, 12, 18, 0.5) 58%, rgba(10, 12, 18, 0.65) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#090B10]/35 via-transparent to-[#090B10]/55"
      />
      <div
        aria-hidden="true"
        className="desktop-grain pointer-events-none absolute inset-0 opacity-[0.028]"
      />

      {/* Primary hero name and headline (tablet & desktop — unchanged) */}
      <div
        data-startup-hero
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-[54%] z-[4] hidden flex-col items-center px-6 text-center transition-all duration-500 sm:top-[22%] sm:flex ${
          hasOpenWindows ? 'opacity-18 blur-[1px]' : 'opacity-100'
        }`}
      >
        <h1 className="bg-gradient-to-b from-[#F1F5F9] via-[#E2E8F0] to-[#CBD5E1]/85 bg-clip-text text-[clamp(2.6rem,6.5vw,5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-transparent drop-shadow-[0_14px_34px_rgba(0,0,0,0.72)]">
          {PROFILE.name}
        </h1>
        <p className="mt-2.5 max-w-2xl text-[14px] font-normal tracking-[0.03em] text-[#CBD5E1]/90 drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] sm:mt-3 sm:text-[16px] md:text-[17px]">
          Aspiring Analyst | Turning Data into Actionable Insights
        </p>
      </div>

      {/* Optional minimal macOS-inspired desktop widgets (hidden by default, toggle via View menu) */}
      {!isMobile && (
        <DesktopWidgets
          visible={showWidgets}
          clock={clock}
          hasOpenWindows={hasOpenWindows}
          onHide={onToggleWidgets}
        />
      )}

      {/* Mobile-only clean, non-overlapping desktop layout (<640px) */}
      {isMobile && (
        <div
          className={`fixed inset-x-0 top-0 bottom-0 z-[5] flex flex-col justify-between overflow-y-auto px-3 pb-[calc(86px+env(safe-area-inset-bottom,0px))] pt-[calc(44px+env(safe-area-inset-top,0px))] transition-opacity duration-300 ${
            hasOpenWindows ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
          aria-label="Mobile desktop"
        >
          {/* Compact centered hero (clock lives solely in the top menu bar) */}
          <div className="mt-[20vh] flex flex-col items-center text-center sm:hidden">
            <h1 className="bg-gradient-to-b from-[#F1F5F9] via-[#E2E8F0] to-[#CBD5E1]/85 bg-clip-text text-[clamp(2rem,10vw,2.75rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-transparent drop-shadow-[0_10px_24px_rgba(0,0,0,0.72)]">
              {PROFILE.name}
            </h1>
            <p className="mt-1.5 max-w-[280px] text-[12px] font-normal leading-snug tracking-[0.02em] text-[#CBD5E1]/90 drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]">
              Aspiring Analyst | Turning Data into Actionable Insights
            </p>
          </div>

          {/* Organized folder & social shortcut grids — zero overlap even at 320px */}
          <div className="my-auto flex w-full flex-col items-center gap-7 pt-6">
            <div className="grid w-full max-w-[340px] grid-cols-2 gap-x-3 gap-y-4">
              {DESKTOP_FOLDERS.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  data-launch-origin={`desktop-${folder.id}`}
                  onClick={() => onShortcutClick(folder.id, `desktop-${folder.id}`)}
                  aria-label={`Open ${folder.label}`}
                  className="group flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-xl p-1.5 text-center transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/65 motion-reduce:transform-none motion-reduce:transition-none"
                >
                  <div className="flex h-12 w-14 items-center justify-center overflow-visible">
                    <FolderIcon
                      label={folder.label}
                      accent={folder.accent}
                      icon={folder.icon}
                      previewTitle={folder.previewTitle}
                      previewLines={folder.previewLines}
                      badgeCount={folder.badgeCount}
                      compact
                    />
                  </div>
                  <span className="whitespace-nowrap text-[12px] font-medium leading-tight text-[#F1F5F9] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                    {folder.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex w-full max-w-[300px] flex-col items-center gap-2.5 border-t border-white/[0.08] pt-4">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#94A3B8]/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                Links
              </span>
              <div className="flex w-full items-center justify-center gap-5">
              <a
                href={SOCIAL_LINKS.github.url}
                target="_blank"
                rel="noopener noreferrer"
                data-launch-origin="desktop-github"
                aria-label="Open GitHub"
                className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl p-1 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/65"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/18 bg-gradient-to-b from-[#24292f] to-[#0d1117] text-white shadow-[0_6px_14px_rgba(0,0,0,0.65)]">
                  <GitHubIcon className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-medium text-[#F1F5F9]/95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                  GitHub
                </span>
              </a>

              <a
                href={SOCIAL_LINKS.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                data-launch-origin="desktop-linkedin"
                aria-label="Open LinkedIn"
                className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl p-1 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/65"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/22 bg-gradient-to-b from-[#0b73db] to-[#084c91] text-white shadow-[0_6px_14px_rgba(0,0,0,0.65)]">
                  <LinkedInIcon className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-medium text-[#F1F5F9]/95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                  LinkedIn
                </span>
              </a>

              <a
                href={SOCIAL_LINKS.whatsapp.url}
                target="_blank"
                rel="noopener noreferrer"
                data-launch-origin="desktop-whatsapp"
                aria-label="Open WhatsApp"
                className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl p-1 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/65"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/22 bg-gradient-to-b from-[#2be06f] to-[#199e4b] text-white shadow-[0_6px_14px_rgba(0,0,0,0.65)]">
                  <WhatsAppIcon className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-medium text-[#F1F5F9]/95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                  WhatsApp
                </span>
              </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle snap-to-grid cell target while dragging */}
      {!isMobile && snapPreviewPixel && (
        <div
          aria-hidden="true"
          style={{
            left: snapPreviewPixel.x + 6,
            top: snapPreviewPixel.y + 4,
            width: gridMetrics.cellW - 12,
            height: gridMetrics.cellH - 12,
          }}
          className="pointer-events-none fixed z-[4] rounded-xl border border-dashed border-[#38BDF8]/45 bg-[#38BDF8]/[0.06] backdrop-blur-[2px] transition-[left,top] duration-120 ease-out"
        />
      )}

      {!isMobile && (
      <div aria-label="Desktop shortcuts">
        {DESKTOP_FOLDERS.map((folder) => (
          <DesktopShortcut
            key={folder.id}
            id={folder.id}
            label={folder.label}
            position={getShortcutPosition(folder.id)}
            cellWidth={gridMetrics.cellW}
            isSelected={selectedShortcutId === folder.id}
            isDragging={dragState?.id === folder.id}
            isDimmed={hasOpenWindows}
            disableIconHoverScale
            onSelect={setSelectedShortcutId}
            onDragStart={handleDragStart}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
            onOpen={onShortcutClick}
          >
            <FolderIcon
              label={folder.label}
              accent={folder.accent}
              icon={folder.icon}
              previewTitle={folder.previewTitle}
              previewLines={folder.previewLines}
              badgeCount={folder.badgeCount}
            />
          </DesktopShortcut>
        ))}

        <DesktopShortcut
          id="github"
          label="GitHub"
          href={SOCIAL_LINKS.github.url}
          position={getShortcutPosition('github')}
          cellWidth={gridMetrics.cellW}
          isSelected={selectedShortcutId === 'github'}
          isDragging={dragState?.id === 'github'}
          isDimmed={hasOpenWindows}
          onSelect={setSelectedShortcutId}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
        >
          <div className="flex h-[50px] w-[50px] items-center justify-center rounded-[13px] border border-white/18 bg-gradient-to-b from-[#24292f] to-[#0d1117] text-white shadow-[0_8px_18px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.2)] sm:h-[52px] sm:w-[52px]">
            <GitHubIcon className="h-8 w-8 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] sm:h-[34px] sm:w-[34px]" />
          </div>
        </DesktopShortcut>

        <DesktopShortcut
          id="linkedin"
          label="LinkedIn"
          href={SOCIAL_LINKS.linkedin.url}
          position={getShortcutPosition('linkedin')}
          cellWidth={gridMetrics.cellW}
          isSelected={selectedShortcutId === 'linkedin'}
          isDragging={dragState?.id === 'linkedin'}
          isDimmed={hasOpenWindows}
          onSelect={setSelectedShortcutId}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
        >
          <div className="flex h-[50px] w-[50px] items-center justify-center rounded-[13px] border border-white/22 bg-gradient-to-b from-[#0b73db] to-[#084c91] text-white shadow-[0_8px_18px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.28)] sm:h-[52px] sm:w-[52px]">
            <LinkedInIcon className="h-7 w-7 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] sm:h-[30px] sm:w-[30px]" />
          </div>
        </DesktopShortcut>

        <DesktopShortcut
          id="whatsapp"
          label="WhatsApp"
          href={SOCIAL_LINKS.whatsapp.url}
          position={getShortcutPosition('whatsapp')}
          cellWidth={gridMetrics.cellW}
          isSelected={selectedShortcutId === 'whatsapp'}
          isDragging={dragState?.id === 'whatsapp'}
          isDimmed={hasOpenWindows}
          onSelect={setSelectedShortcutId}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
        >
          <div className="flex h-[50px] w-[50px] items-center justify-center rounded-[13px] border border-white/22 bg-gradient-to-b from-[#2be06f] to-[#199e4b] text-white shadow-[0_8px_18px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.3)] sm:h-[52px] sm:w-[52px]">
            <WhatsAppIcon className="h-7 w-7 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)] sm:h-[31px] sm:w-[31px]" />
          </div>
        </DesktopShortcut>
      </div>
      )}

      <div className="contents">{children}</div>

      {contextMenu && (
        <div
          ref={menuRef}
          role="menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          className="glass-popover menu-popover-in fixed z-[950] w-52 rounded-xl p-1.5 text-[12.5px] text-slate-100"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setContextMenu(null)
              onArrangeWindows()
            }}
            className="menu-item"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-slate-200" />
            <span>Arrange Windows</span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setContextMenu(null)
              onToggleAmbientGlow()
            }}
            className="menu-item"
          >
            <Sparkles className="h-3.5 w-3.5 text-slate-200" />
            <span>{ambientGlow ? 'Pause Ambient Glow' : 'Resume Ambient Glow'}</span>
          </button>
          {onToggleWidgets && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setContextMenu(null)
                onToggleWidgets()
              }}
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
          <div className="my-1 h-px bg-white/10" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setContextMenu(null)
              setShortcutCells(resolveAllCells(getInitialCells(gridMetrics), gridMetrics))
              onResetDesktop()
            }}
            className="menu-item"
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-300" />
            <span>Reset Desktop</span>
          </button>
        </div>
      )}
    </main>
  )
}
