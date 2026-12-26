import { useMemo, useState } from 'react'
import { Download, ExternalLink, FileText, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { RESUME_FILES } from '../../data/documents'

const RESUME_PAGE_MODULES = import.meta.glob('/src/assets/resume/pages/*.png', {
  eager: true,
  import: 'default',
})

const MIN_ZOOM = 70
const MAX_ZOOM = 200
const ZOOM_STEP = 15
const DEFAULT_ZOOM = 100

export function ResumeApp() {
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)

  const resumeFile = RESUME_FILES[0] ?? null

  const pageUrls = useMemo(() => {
    return Object.entries(RESUME_PAGE_MODULES)
      .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
      .map(([, url]) => url)
  }, [])

  const handleZoomOut = () => setZoom((prev) => Math.max(MIN_ZOOM, prev - ZOOM_STEP))
  const handleZoomIn = () => setZoom((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP))
  const handleResetZoom = () => setZoom(DEFAULT_ZOOM)

  if (!resumeFile) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center text-slate-100">
        <FileText className="h-10 w-10 text-slate-400" strokeWidth={1.6} />
        <h2 className="mt-4 text-lg font-semibold text-white">Resume unavailable</h2>
        <p className="mt-1.5 text-sm text-slate-400">
          No resume PDF was found in the resume folder.
        </p>
      </div>
    )
  }

  const pageCount = pageUrls.length
  const displayWidthPercent = zoom

  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-hidden text-slate-100"
      onClick={(event) => event.stopPropagation()}
    >
      {/* Compact document viewer toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#121622]/85 px-3 py-2 backdrop-blur-xl sm:gap-2.5 sm:px-4 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <FileText className="h-4 w-4 shrink-0 text-[#38BDF8]" strokeWidth={1.8} />
          <span className="truncate text-[12.5px] font-medium text-[#F1F5F9]" title={resumeFile.name}>
            Fenil Patel &mdash; Resume
          </span>
          {pageCount > 0 && (
            <span className="chip-neutral hidden shrink-0 rounded-md px-2 py-0.5 text-[10.5px] font-medium tabular-nums sm:inline">
              {pageCount} {pageCount === 1 ? 'page' : 'pages'}
            </span>
          )}
        </div>

        {/* Zoom controls */}
        {pageCount > 0 && (
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0E111A] p-0.5">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              className="rounded-md p-1.5 text-[#CBD5E1] transition-colors hover:bg-white/[0.1] hover:text-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              aria-label="Reset zoom to fit width"
              title="Reset zoom"
              className="min-w-[48px] rounded-md px-1.5 py-1 text-center text-[11.5px] font-medium tabular-nums text-[#F1F5F9] transition-colors hover:bg-white/[0.08]"
            >
              {zoom}%
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              className="rounded-md p-1.5 text-[#CBD5E1] transition-colors hover:bg-white/[0.1] hover:text-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            {zoom !== DEFAULT_ZOOM && (
              <button
                type="button"
                onClick={handleResetZoom}
                aria-label="Fit width"
                title="Fit width"
                className="rounded-md p-1.5 text-[#CBD5E1] transition-colors hover:bg-white/[0.1] hover:text-[#F1F5F9]"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
          </div>
        )}

        {/* Open & Download actions */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={resumeFile.url}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium sm:px-3"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Open PDF</span>
          </a>
          <a
            href={resumeFile.url}
            download={resumeFile.name}
            className="btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium sm:min-h-0 sm:px-3"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="sm:hidden">Download</span>
            <span className="hidden sm:inline">Download Resume</span>
          </a>
        </div>
      </div>

      {/* Scrollable document viewer */}
      <div className="window-content relative min-h-0 flex-1 overflow-auto bg-[#090B10]/90 p-2.5 sm:p-6">
        {pageCount > 0 ? (
          <div
            className="mx-auto flex flex-col items-center gap-5 transition-[width] duration-150 ease-out"
            style={{
              width: `${displayWidthPercent}%`,
              maxWidth: zoom <= 100 ? '820px' : 'none',
            }}
          >
            {pageUrls.map((pageUrl, index) => (
              <div
                key={pageUrl}
                className="w-full overflow-hidden rounded-lg border border-white/12 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
              >
                <img
                  src={pageUrl}
                  alt={`Fenil Patel Resume — Page ${index + 1}`}
                  className="block h-auto w-full select-none"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        ) : (
          <iframe
            src={resumeFile.url}
            title={resumeFile.name}
            className="h-full min-h-[480px] w-full rounded-lg border border-white/10 bg-white"
          />
        )}
      </div>
    </div>
  )
}
