import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowLeft, Calendar, Download, ExternalLink, Eye } from 'lucide-react'
import { CERTIFICATES } from '../../data/certificatesData'

function buildDownloadFilename(cert) {
  const sourceName = cert.downloadName || cert.file || 'certificate.pdf'
  const cleanSource = sourceName.split('?')[0]
  const dotIndex = cleanSource.lastIndexOf('.')
  const ext = dotIndex >= 0 ? cleanSource.slice(dotIndex).toLowerCase() : '.pdf'

  const rawBase = `${cert.issuer} ${cert.title.split(':')[0]} Certificate`
  const sanitizedBase = rawBase
    .replaceAll(/\(via\s+/gi, '')
    .replaceAll(/[()]/g, '')
    .replaceAll(/[<>:"/\\|?*]/g, '')
    .trim()
    .replaceAll(/\s+/g, '-')
    .replaceAll(/-+/g, '-')

  return `${sanitizedBase || 'Certificate'}${ext}`
}

export function CertificatesApp({ payload, payloadNonce = 0 }) {
  const [localSelection, setLocalSelection] = useState(() => ({
    id: payload?.certificateId ?? null,
    nonce: payloadNonce,
  }))
  const lightboxRef = useRef(null)

  const selectedId =
    payload?.certificateId && payloadNonce > localSelection.nonce
      ? payload.certificateId
      : localSelection.id

  const selectCertificate = (id) => {
    setLocalSelection({ id, nonce: payloadNonce })
  }

  const selectedCertificate = CERTIFICATES.find((cert) => cert.id === selectedId) ?? null

  useEffect(() => {
    if (!selectedCertificate) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setLocalSelection({ id: null, nonce: payloadNonce })
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [payloadNonce, selectedCertificate])

  useEffect(() => {
    if (!selectedCertificate || !lightboxRef.current) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.from('.cert-lightbox-backdrop', {
        opacity: 0,
        duration: 0.2,
        ease: 'power2.out',
      })
      gsap.from('.cert-lightbox-image', {
        scale: 0.96,
        opacity: 0,
        duration: 0.26,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, lightboxRef)

    return () => ctx.revert()
  }, [selectedCertificate])

  if (selectedCertificate) {
    const safeFilename = buildDownloadFilename(selectedCertificate)

    return (
      <div
        ref={lightboxRef}
        className="flex h-full min-h-0 flex-col overflow-x-hidden text-[#F1F5F9]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#121622]/90 px-4 py-3 backdrop-blur-xl sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => selectCertificate(null)}
              className="btn-secondary inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium sm:min-h-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>

            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-[#F1F5F9]">
                {selectedCertificate.title}
              </h2>
              <p className="truncate text-xs tabular-nums text-[#CBD5E1]">
                <span className="font-medium text-[#F1F5F9]">{selectedCertificate.issuer}</span>
                <span className="mx-1.5 text-[#94A3B8]">&middot;</span>
                <span>{selectedCertificate.date}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {selectedCertificate.verifyLink && (
              <a
                href={selectedCertificate.verifyLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Verify</span>
              </a>
            )}
            <a
              href={selectedCertificate.file}
              download={safeFilename}
              className="btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </a>
          </div>
        </div>

        {/* Click dark backdrop outside certificate to close */}
        <div
          role="presentation"
          onClick={() => selectCertificate(null)}
          className="cert-lightbox-backdrop flex min-h-0 flex-1 cursor-zoom-out items-center justify-center overflow-hidden bg-[#090B10]/80 p-4 backdrop-blur-[2px] sm:p-6"
        >
          <img
            src={selectedCertificate.thumbnail}
            alt={`${selectedCertificate.title} — ${selectedCertificate.issuer}`}
            onClick={(event) => event.stopPropagation()}
            className="cert-lightbox-image max-h-full max-w-full cursor-default rounded-xl border border-white/15 bg-white object-contain shadow-[0_26px_70px_rgba(0,0,0,0.75)]"
          />
        </div>
      </div>
    )
  }

  return (
    <div
      className="@container window-content h-full min-h-0 overflow-x-hidden overflow-y-auto px-4 py-4 text-[#F1F5F9] sm:px-7 sm:py-6"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-5 border-b border-white/10 pb-4">
          <h2 className="text-xl font-semibold tracking-tight text-[#F1F5F9]">Certificates</h2>
          <p className="mt-1 text-sm text-[#CBD5E1]">
            Completed simulations and verified learning credentials.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-5 @md:grid-cols-2 @3xl:grid-cols-3">
          {CERTIFICATES.map((cert) => (
            <article
              key={cert.id}
              className="surface-card surface-card-hover group flex h-full flex-col rounded-2xl p-3.5"
            >
              {/* Standardized 16:10 thumbnail preserving complete certificate */}
              <button
                type="button"
                onClick={() => selectCertificate(cert.id)}
                aria-label={`View ${cert.title}`}
                className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-white/10 bg-white p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/65"
              >
                <img
                  src={cert.thumbnail}
                  alt={cert.title}
                  className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                />
              </button>

              <div className="flex flex-1 flex-col pt-3.5">
                <h3 className="text-[15px] font-semibold leading-snug text-[#F1F5F9]">
                  {cert.title}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="font-semibold text-[#F1F5F9]">{cert.issuer}</span>
                  <span className="inline-flex items-center gap-1 font-medium tabular-nums text-[#CBD5E1]">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                    <span>{cert.date}</span>
                  </span>
                </div>

                {/* Uniform neutral slate skill tags */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {cert.skills.map((skill) => (
                    <span
                      key={skill}
                      className="chip-neutral rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-snug"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Bottom-aligned action bar */}
                <div className="mt-auto flex items-center gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => selectCertificate(cert.id)}
                    className="btn-primary inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium sm:min-h-[34px]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </button>

                  {cert.verifyLink && (
                    <a
                      href={cert.verifyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Verify</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
