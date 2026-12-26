import { useState } from 'react'
import { Download, ExternalLink, File, FileImage, FileText, FolderOpen } from 'lucide-react'

function FileTypeIcon({ kind, className }) {
  if (kind === 'pdf') return <FileText className={className} strokeWidth={1.8} />
  if (kind === 'image') return <FileImage className={className} strokeWidth={1.8} />
  return <File className={className} strokeWidth={1.8} />
}

export function FinderDocumentsView({
  folderName,
  subtitle,
  files,
  downloadLabel = 'Download',
  emptyTitle,
  emptyDescription,
}) {
  const [selectedId, setSelectedId] = useState(() => files[0]?.id ?? null)

  const selectedFile = files.find((file) => file.id === selectedId) ?? files[0] ?? null

  if (files.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center text-slate-100">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05] text-slate-300">
          <FolderOpen className="h-8 w-8" strokeWidth={1.6} />
        </div>
        <h2 className="mt-5 text-lg font-semibold tracking-tight text-white">
          {emptyTitle ?? `No files in ${folderName}`}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          {emptyDescription ?? `Add documents to the ${folderName} folder to display them here.`}
        </p>
      </div>
    )
  }

  return (
    <div
      className="flex h-full min-h-0 flex-col text-slate-100 md:flex-row"
      onClick={(event) => event.stopPropagation()}
    >
      {/* Finder sidebar listing actual folder files */}
      <aside className="flex w-full shrink-0 flex-col border-b border-white/10 bg-black/20 md:w-[270px] md:border-b-0 md:border-r lg:w-[300px]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-white">{folderName}</h2>
            {subtitle && <p className="truncate text-[11px] text-slate-400">{subtitle}</p>}
          </div>
          <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10.5px] font-medium text-slate-300">
            {files.length} {files.length === 1 ? 'file' : 'files'}
          </span>
        </div>

        <ul className="flex max-h-40 gap-1.5 overflow-x-auto p-2.5 md:max-h-none md:flex-1 md:flex-col md:overflow-x-visible md:overflow-y-auto">
          {files.map((file) => {
            const isSelected = selectedFile?.id === file.id
            return (
              <li key={file.id} className="shrink-0 md:w-full">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    setSelectedId(file.id)
                  }}
                  title={file.name}
                  className={`flex w-[220px] items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors md:w-full ${
                    isSelected
                      ? 'bg-white/[0.14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 ${
                      file.kind === 'pdf'
                        ? 'bg-rose-500/15 text-rose-300'
                        : file.kind === 'image'
                          ? 'bg-sky-500/15 text-sky-300'
                          : 'bg-white/[0.06] text-slate-300'
                    }`}
                  >
                    <FileTypeIcon kind={file.kind} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="break-all text-[12px] font-medium leading-snug line-clamp-2">
                      {file.name}
                    </div>
                    <span className="mt-1 inline-block rounded border border-white/10 bg-black/30 px-1.5 py-0.5 text-[10px] font-medium tracking-wider text-slate-300">
                      {file.extension}
                    </span>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </aside>

      {/* Preview & actions pane */}
      <div className="flex min-h-0 flex-1 flex-col bg-[#0b0d13]/70">
        {selectedFile && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-white/[0.025] px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <FileTypeIcon
                  kind={selectedFile.kind}
                  className="h-4 w-4 shrink-0 text-slate-300"
                />
                <span
                  className="truncate text-[12.5px] font-medium text-white"
                  title={selectedFile.name}
                >
                  {selectedFile.name}
                </span>
                <span className="hidden shrink-0 rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-slate-300 sm:inline">
                  {selectedFile.extension}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={selectedFile.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.12] hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open</span>
                </a>
                <a
                  href={selectedFile.url}
                  download={selectedFile.name}
                  onClick={(event) => event.stopPropagation()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/18 bg-white/[0.14] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/[0.22]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{downloadLabel}</span>
                </a>
              </div>
            </div>

            <div className="relative min-h-[260px] flex-1 overflow-hidden p-3">
              {selectedFile.kind === 'pdf' ? (
                <iframe
                  key={selectedFile.id}
                  src={selectedFile.url}
                  title={selectedFile.name}
                  className="h-full w-full rounded-xl border border-white/10 bg-white shadow-inner"
                />
              ) : selectedFile.kind === 'image' ? (
                <div className="flex h-full w-full items-center justify-center overflow-auto rounded-xl border border-white/10 bg-black/35 p-3">
                  <img
                    src={selectedFile.url}
                    alt={selectedFile.name}
                    className="max-h-full max-w-full rounded-lg object-contain shadow-lg"
                  />
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center rounded-xl border border-white/10 bg-black/25 p-6 text-center">
                  <FileTypeIcon kind={selectedFile.kind} className="h-10 w-10 text-slate-300" />
                  <p className="mt-3 break-all text-sm font-medium text-white">
                    {selectedFile.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Use Open or {downloadLabel} above to view this {selectedFile.extension} file.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
