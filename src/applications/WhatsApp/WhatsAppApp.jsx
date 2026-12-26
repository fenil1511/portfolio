import { useEffect, useRef, useState } from 'react'
import { Check, Copy, ExternalLink, MessageCircle } from 'lucide-react'
import { WhatsAppIcon } from '../../components/Icons/SocialIcons'
import { PROFILE, SOCIAL_LINKS } from '../../data/portfolioData'

export function WhatsAppApp() {
  const [copied, setCopied] = useState(false)
  const [draftMessage, setDraftMessage] = useState('')
  const copyTimerRef = useRef(null)
  const { displayNumber, url } = SOCIAL_LINKS.whatsapp

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyNumber = async (event) => {
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(displayNumber)
      setCopied(true)
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const trimmed = draftMessage.trim()
  const chatUrl = trimmed ? `${url}?text=${encodeURIComponent(trimmed)}` : url

  return (
    <div
      className="flex h-full flex-col gap-5 p-6 text-slate-100 sm:p-7"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.04] p-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-lg ring-1 ring-white/20">
          <WhatsAppIcon className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">{PROFILE.name}</h2>
          <p className="text-xs font-medium text-emerald-300/90">WhatsApp Contact</p>
          <p className="mt-1.5 font-mono text-base font-medium tracking-wide text-white">
            {displayNumber}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopyNumber}
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.06] px-4 py-2.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/[0.14]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-300" />
              <span className="text-emerald-200">Number copied</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Copy Number</span>
            </>
          )}
        </button>

        <a
          href={chatUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-[#042411] shadow-sm transition-colors hover:bg-[#31e073]"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Start WhatsApp Chat</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <label className="flex flex-1 flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Optional Message Preview
        </span>
        <textarea
          value={draftMessage}
          onChange={(event) => setDraftMessage(event.target.value)}
          placeholder="Hi Fenil, I saw your data analyst portfolio and would love to connect..."
          rows={4}
          className="min-h-[100px] flex-1 resize-none rounded-xl border border-white/12 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
        />
      </label>

      <p className="border-t border-white/10 pt-3.5 text-xs text-slate-400">
        Opens WhatsApp externally only when you click Start WhatsApp Chat ({url}).
      </p>
    </div>
  )
}
