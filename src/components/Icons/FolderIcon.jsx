import { Award, Briefcase, Folder, FolderKanban, GraduationCap } from 'lucide-react'

const ACCENT_PALETTES = {
  steelblue: {
    tabGradient: 'linear-gradient(180deg, #455d80 0%, #364966 100%)',
    backGradient: 'linear-gradient(180deg, #3e5475 0%, #2f415c 100%)',
    frontGradient: 'linear-gradient(180deg, #7892b8 0%, #647fa8 100%)',
    topHighlight: 'rgba(226, 234, 245, 0.56)',
    innerEdge: 'rgba(203, 215, 232, 0.28)',
    foldShadow: 'rgba(26, 39, 61, 0.46)',
    paperClass: 'bg-[#f1f3f8] border-slate-300/85',
    badgeBg: 'rgba(226, 232, 240, 0.96)',
    badgeText: '#364966',
    titleText: '#455d80',
    emblemClass:
      'text-slate-100/58 drop-shadow-[0_1px_0_rgba(20,32,52,0.42)] group-hover:text-white/75 group-focus-visible:text-white/75',
    emblem: FolderKanban,
  },
  midnight: {
    tabGradient: 'linear-gradient(180deg, #100b52 0%, #070333 100%)',
    backGradient: 'linear-gradient(180deg, #0b073f 0%, #050226 100%)',
    frontGradient: 'linear-gradient(180deg, #171163 0%, #08043d 62%, #050229 100%)',
    topHighlight: 'rgba(165, 180, 252, 0.42)',
    innerEdge: 'rgba(165, 180, 252, 0.2)',
    foldShadow: 'rgba(2, 1, 16, 0.62)',
    badgeBg: 'rgba(224, 231, 255, 0.96)',
    badgeText: '#08043d',
    titleText: '#1e1b6b',
    emblemClass:
      'text-indigo-100/55 drop-shadow-[0_1px_0_rgba(0,0,0,0.5)] group-hover:text-indigo-100/75 group-focus-visible:text-indigo-100/75',
    emblem: FolderKanban,
  },
  pearl: {
    tabGradient: 'linear-gradient(180deg, #c5cedb 0%, #aab6c6 100%)',
    backGradient: 'linear-gradient(180deg, #bcc6d4 0%, #9da9ba 100%)',
    frontGradient: 'linear-gradient(180deg, #f7f9fc 0%, #e8edf5 52%, #d6deea 100%)',
    topHighlight: 'rgba(255, 255, 255, 0.92)',
    innerEdge: 'rgba(255, 255, 255, 0.55)',
    foldShadow: 'rgba(51, 65, 85, 0.26)',
    paperClass: 'bg-[#f6f4ef] border-slate-300/95',
    badgeBg: 'rgba(226, 232, 240, 0.95)',
    badgeText: '#334155',
    titleText: '#475569',
    emblemClass:
      'text-slate-600/42 drop-shadow-[0_1px_0_rgba(255,255,255,0.78)] group-hover:text-slate-700/58 group-focus-visible:text-slate-700/58',
    emblem: FolderKanban,
  },
  gold: {
    tabGradient: 'linear-gradient(180deg, #d9a936 0%, #c29327 100%)',
    backGradient: 'linear-gradient(180deg, #cc9c2d 0%, #a87c1c 100%)',
    frontGradient: 'linear-gradient(180deg, #f9d976 0%, #f4c95d 48%, #e8b949 100%)',
    topHighlight: 'rgba(255, 250, 224, 0.72)',
    innerEdge: 'rgba(255, 241, 184, 0.38)',
    foldShadow: 'rgba(92, 61, 8, 0.36)',
    badgeBg: 'rgba(254, 243, 199, 0.96)',
    badgeText: '#92400e',
    titleText: '#a16207',
    emblemClass: 'text-[#5c3d08]/42 drop-shadow-[0_1px_0_rgba(255,248,220,0.5)] group-hover:text-[#5c3d08]/58 group-focus-visible:text-[#5c3d08]/58',
    emblem: FolderKanban,
  },
  lavender: {
    tabGradient: 'linear-gradient(180deg, #5e4d94 0%, #4a3b7a 100%)',
    backGradient: 'linear-gradient(180deg, #524285 0%, #3b2f63 100%)',
    frontGradient: 'linear-gradient(180deg, #806db8 0%, #6d5aa8 100%)',
    topHighlight: 'rgba(237, 233, 254, 0.44)',
    innerEdge: 'rgba(216, 210, 240, 0.24)',
    foldShadow: 'rgba(28, 20, 56, 0.48)',
    badgeBg: 'rgba(237, 233, 254, 0.96)',
    badgeText: '#4a3b7a',
    titleText: '#5e4d94',
    emblem: FolderKanban,
  },
  indigo: {
    tabGradient: 'linear-gradient(180deg, #4f59b5 0%, #31387d 100%)',
    backGradient: 'linear-gradient(180deg, #323980 0%, #1f2457 100%)',
    frontGradient: 'linear-gradient(180deg, #6471d6 0%, #4650b3 58%, #313987 100%)',
    topHighlight: 'rgba(224, 231, 255, 0.5)',
    innerEdge: 'rgba(199, 210, 254, 0.24)',
    foldShadow: 'rgba(15, 18, 48, 0.42)',
    badgeBg: 'rgba(224, 231, 255, 0.95)',
    badgeText: '#312e81',
    titleText: '#3730a3',
    emblem: FolderKanban,
  },
  emerald: {
    tabGradient: 'linear-gradient(180deg, #278d6e 0%, #135944 100%)',
    backGradient: 'linear-gradient(180deg, #15634b 0%, #0b3f30 100%)',
    frontGradient: 'linear-gradient(180deg, #32ab86 0%, #1c8062 58%, #125d47 100%)',
    topHighlight: 'rgba(209, 250, 229, 0.48)',
    innerEdge: 'rgba(167, 243, 208, 0.22)',
    foldShadow: 'rgba(4, 36, 27, 0.45)',
    badgeBg: 'rgba(209, 250, 229, 0.95)',
    badgeText: '#065f46',
    titleText: '#047857',
    emblem: Briefcase,
  },
  amber: {
    tabGradient: 'linear-gradient(180deg, #ba8129 0%, #7d5010 100%)',
    backGradient: 'linear-gradient(180deg, #875714 0%, #59370a 100%)',
    frontGradient: 'linear-gradient(180deg, #d99b3b 0%, #b57720 58%, #875412 100%)',
    topHighlight: 'rgba(254, 243, 199, 0.52)',
    innerEdge: 'rgba(253, 230, 138, 0.24)',
    foldShadow: 'rgba(54, 32, 4, 0.44)',
    badgeBg: 'rgba(254, 243, 199, 0.96)',
    badgeText: '#92400e',
    titleText: '#92400e',
    emblem: Award,
  },
  violet: {
    tabGradient: 'linear-gradient(180deg, #7455b8 0%, #482e7e 100%)',
    backGradient: 'linear-gradient(180deg, #4f348a 0%, #321e5b 100%)',
    frontGradient: 'linear-gradient(180deg, #8c6cd1 0%, #6b4ab3 58%, #4d328a 100%)',
    topHighlight: 'rgba(237, 233, 254, 0.5)',
    innerEdge: 'rgba(221, 214, 254, 0.24)',
    foldShadow: 'rgba(29, 16, 56, 0.45)',
    badgeBg: 'rgba(237, 233, 254, 0.96)',
    badgeText: '#5b21b6',
    titleText: '#5b21b6',
    emblem: GraduationCap,
  },
}

const DEFAULT_PREVIEW_LINES = ['88%', '70%', '80%']

function normalizeLineWidth(line, index) {
  if (typeof line === 'number' && Number.isFinite(line)) {
    return `${Math.max(25, Math.min(100, line))}%`
  }
  if (typeof line === 'string' && /^\d{1,3}%$/.test(line.trim())) {
    return line.trim()
  }
  return DEFAULT_PREVIEW_LINES[index % DEFAULT_PREVIEW_LINES.length]
}

function FolderVisual({
  label,
  accent = 'steelblue',
  previewTitle,
  previewLines = DEFAULT_PREVIEW_LINES,
  badgeCount,
  icon,
  showLabel = false,
  compact = false,
}) {
  const palette = ACCENT_PALETTES[accent] ?? ACCENT_PALETTES.steelblue
  const Emblem = icon ?? palette.emblem ?? Folder
  const lines = (Array.isArray(previewLines) && previewLines.length > 0
    ? previewLines
    : DEFAULT_PREVIEW_LINES
  ).slice(0, 3)
  const docTitle = previewTitle ?? label
  const hasBadge = badgeCount !== undefined && badgeCount !== null

  return (
    <span className="inline-flex flex-col items-center">
      <span
        className={`relative block overflow-visible select-none ${
          compact ? 'h-[44px] w-[52px]' : 'h-[48px] w-[58px] sm:h-[52px] sm:w-[64px]'
        }`}
        aria-hidden="true"
      >
        {/* Layer 1: Back tab & rear folder wall (z-10) */}
        <span className="pointer-events-none absolute inset-0 z-10">
          {/* Rounded back tab */}
          <span
            className={`absolute left-[1px] top-0 rounded-t-[5px] rounded-br-[3px] shadow-[0_2px_6px_rgba(0,0,0,0.45)] ${
              compact ? 'h-[11px] w-[22px]' : 'h-[12px] w-[25px] sm:h-[13px] sm:w-[27px]'
            }`}
            style={{
              background: palette.tabGradient,
              boxShadow: `inset 0 1px 0 ${palette.innerEdge}`,
            }}
          />
          {/* Rear folder body */}
          <span
            className={`absolute inset-x-0 bottom-0 rounded-[8px] rounded-tl-[4px] shadow-[0_8px_16px_-3px_rgba(0,0,0,0.68)] ${
              compact ? 'top-[5px]' : 'top-[6px]'
            }`}
            style={{
              background: palette.backGradient,
              boxShadow: `inset 0 1px 0 ${palette.innerEdge}, 0 8px 16px -3px rgba(0, 0, 0, 0.68)`,
            }}
          />
        </span>

        {/* Layer 2: Peeking paper card (z-20) */}
        <span
          className={`pointer-events-none absolute z-20 flex flex-col justify-between overflow-hidden rounded-[4px] border px-1.5 py-1 text-left shadow-[0_-1px_5px_rgba(15,23,42,0.18),0_4px_10px_rgba(15,23,42,0.22)] transition-all duration-300 ease-out will-change-transform translate-y-[4px] rotate-[0deg] group-hover:-translate-y-3.5 group-hover:rotate-[-3deg] group-focus-visible:-translate-y-3.5 group-focus-visible:rotate-[-3deg] motion-reduce:transform-none motion-reduce:transition-none ${
            palette.paperClass ?? 'border-slate-300/80 bg-[#F8FAFC]'
          } ${
            compact
              ? 'left-[5px] right-[5px] top-[7px] h-[28px]'
              : 'left-[6px] right-[6px] top-[8px] h-[30px] sm:h-[33px]'
          }`}
        >
          {/* Paper header row: tiny document title + optional count badge */}
          <span className="flex items-center justify-between gap-1 leading-none">
            <span
              className="truncate font-semibold uppercase tracking-[0.04em]"
              style={{
                color: palette.titleText,
                fontSize: compact ? '4.8px' : '5.2px',
              }}
            >
              {docTitle}
            </span>
            {hasBadge && (
              <span
                className="inline-flex shrink-0 items-center justify-center rounded-[3px] px-[3px] py-[1px] font-bold tabular-nums leading-none"
                style={{
                  backgroundColor: palette.badgeBg,
                  color: palette.badgeText,
                  fontSize: compact ? '4.6px' : '5px',
                }}
              >
                {badgeCount}
              </span>
            )}
          </span>

          {/* Miniature document preview lines */}
          <span className="flex flex-col gap-[2.5px] pb-[1px]">
            {lines.map((line, index) => (
              <span
                key={`${docTitle}-line-${index}`}
                className="block h-[2px] rounded-full bg-slate-300/95"
                style={{ width: normalizeLineWidth(line, index) }}
              />
            ))}
          </span>
        </span>

        {/* Layer 3: Front folder pocket (z-30) */}
        <span
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-center justify-center overflow-hidden rounded-[8px] rounded-tl-[6px] transition-all duration-300 ease-out will-change-transform origin-bottom group-hover:[transform:perspective(320px)_rotateX(-7deg)_translateY(-1.5px)] group-focus-visible:[transform:perspective(320px)_rotateX(-7deg)_translateY(-1.5px)] motion-reduce:transform-none motion-reduce:transition-none ${
            compact ? 'top-[13px]' : 'top-[14px] sm:top-[15px]'
          }`}
          style={{
            background: palette.frontGradient,
            boxShadow: `inset 0 1px 0 ${palette.topHighlight}, inset 0 -2px 4px ${palette.foldShadow}, 0 10px 18px -5px rgba(0, 0, 0, 0.72), 0 2px 5px rgba(0, 0, 0, 0.42)`,
          }}
        >
          {/* Soft upper glass-like sheen on front pocket */}
          <span
            className="pointer-events-none absolute inset-x-0 top-0 h-[42%]"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 100%)',
            }}
          />

          {/* Subtle horizontal upper crease line */}
          <span
            className="pointer-events-none absolute inset-x-[4px] top-[5px] h-px"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.14)' }}
          />

          {/* Centered embossed folder emblem */}
          <Emblem
            className={`relative z-10 transition-colors duration-300 ${
              palette.emblemClass ??
              'text-white/48 drop-shadow-[0_1px_0_rgba(0,0,0,0.34)] group-hover:text-white/62 group-focus-visible:text-white/62'
            } ${
              compact ? 'h-[15px] w-[15px]' : 'h-[17px] w-[17px] sm:h-[19px] sm:w-[19px]'
            }`}
            strokeWidth={1.7}
          />

          {/* Bottom fold / lip crease detail */}
          <span
            className="pointer-events-none absolute inset-x-[5px] bottom-[2.5px] h-[1.5px] rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${palette.foldShadow} 18%, ${palette.foldShadow} 82%, transparent 100%)`,
            }}
          />
          <span
            className="pointer-events-none absolute inset-x-[6px] bottom-[1px] h-px rounded-full"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.16) 25%, rgba(255,255,255,0.16) 75%, transparent 100%)',
            }}
          />
        </span>
      </span>

      {showLabel && label && (
        <span className="mt-1.5 whitespace-nowrap px-1 py-0.5 text-[12px] font-medium leading-tight tracking-[0.01em] text-[#F1F5F9]/95 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] transition-colors group-hover:text-white">
          {label}
        </span>
      )}
    </span>
  )
}

export function FolderIcon({
  label,
  accent = 'steelblue',
  previewTitle,
  previewLines,
  badgeCount,
  icon,
  onClick,
  onDoubleClick,
  compact = false,
}) {
  const isInteractive = typeof onClick === 'function' || typeof onDoubleClick === 'function'

  if (!isInteractive) {
    return (
      <FolderVisual
        label={label}
        accent={accent}
        previewTitle={previewTitle}
        previewLines={previewLines}
        badgeCount={badgeCount}
        icon={icon}
        showLabel={false}
        compact={compact}
      />
    )
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (typeof onClick === 'function') {
        onClick(event)
      } else if (typeof onDoubleClick === 'function') {
        onDoubleClick(event)
      }
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onKeyDown={handleKeyDown}
      aria-label={label ? `Open ${label}` : 'Open folder'}
      className="group inline-flex flex-col items-center justify-center rounded-xl p-1.5 text-center transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/65 active:scale-95 motion-reduce:transform-none motion-reduce:transition-none"
    >
      <FolderVisual
        label={label}
        accent={accent}
        previewTitle={previewTitle}
        previewLines={previewLines}
        badgeCount={badgeCount}
        icon={icon}
        showLabel={Boolean(label)}
        compact={compact}
      />
    </button>
  )
}
