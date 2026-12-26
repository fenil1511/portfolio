import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Check, Copy, ExternalLink, Mail, Phone } from 'lucide-react'
import { GitHubIcon } from '../GitHub/GitHubIcon'
import { LinkedInIcon, WhatsAppIcon } from '../../components/Icons/SocialIcons'
import { SOCIAL_LINKS } from '../../data/portfolioData'

const EMAIL_ADDRESS = 'fenil.patel0706@gmail.com'
const PHONE_DISPLAY = SOCIAL_LINKS.whatsapp.displayNumber
const PHONE_TEL = '+919016468138'
const WHATSAPP_URL = SOCIAL_LINKS.whatsapp.url

const SOCIAL_ROW = [
  {
    id: 'github',
    label: 'GitHub',
    detail: 'fenil1511',
    href: SOCIAL_LINKS.github.url,
    icon: GitHubIcon,
    badgeClass: 'border-white/18 bg-gradient-to-b from-[#24292f] to-[#0d1117] text-white',
    hoverClass: 'hover:border-white/28 hover:bg-white/[0.065]',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    detail: 'Fenil Patel',
    href: SOCIAL_LINKS.linkedin.url,
    icon: LinkedInIcon,
    badgeClass: 'border-white/20 bg-gradient-to-b from-[#0b73db] to-[#084c91] text-white',
    hoverClass: 'hover:border-sky-400/35 hover:bg-sky-500/[0.075]',
  },
]

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return true
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const ok = document.execCommand('copy')
  document.body.removeChild(textarea)
  return ok
}

export function ContactApp() {
  const [copiedKey, setCopiedKey] = useState(null) // 'email' | 'phone' | null
  const [toastText, setToastText] = useState('')
  const containerRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.from('.contact-card', {
        y: 12,
        opacity: 0,
        duration: 0.3,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, el)

    return () => {
      ctx.revert()
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy = async (key, value, message) => {
    try {
      const ok = await copyToClipboard(value)
      if (!ok) throw new Error('Copy unavailable')
      setCopiedKey(key)
      setToastText(message)
      if (timerRef.current) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        setCopiedKey(null)
        setToastText('')
      }, 2000)
    } catch {
      setCopiedKey(null)
      setToastText('Unable to copy automatically.')
      if (timerRef.current) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setToastText(''), 2200)
    }
  }

  return (
    <div
      ref={containerRef}
      className="@container flex flex-col gap-4 overflow-x-hidden p-4 text-[#F1F5F9] sm:p-6"
      onClick={(event) => event.stopPropagation()}
    >
      <header className="border-b border-white/10 pb-3.5">
        <h2 className="text-xl font-semibold tracking-tight text-[#F1F5F9]">Let&apos;s Connect</h2>
        <p className="mt-1 text-sm text-[#CBD5E1]">
          Open to Data Analyst roles, internships, and collaborations.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
        {/* Row 1: GitHub | LinkedIn */}
        {SOCIAL_ROW.map((channel) => {
          const Icon = channel.icon
          return (
            <a
              key={channel.id}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-card surface-card surface-card-hover group flex h-[74px] items-center justify-between gap-3 rounded-2xl px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/65"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-md transition-transform duration-200 group-hover:scale-105 ${channel.badgeClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold leading-tight text-[#F1F5F9]">
                    {channel.label}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[#CBD5E1]">{channel.detail}</div>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#94A3B8] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#38BDF8]" />
            </a>
          )
        })}

        {/* Row 2: Full-width prominent Email CTA */}
        <article className="contact-card surface-card flex flex-col justify-between gap-3.5 rounded-2xl border-[#38BDF8]/35 p-4 transition-colors duration-200 hover:border-[#38BDF8]/50 @sm:col-span-2 @lg:flex-row @lg:items-center">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/15 text-[#38BDF8] shadow-sm">
              <Mail className="h-5 w-5" strokeWidth={1.85} />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                Email
              </div>
              <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="mt-0.5 block break-all text-[13px] font-semibold text-[#F1F5F9] transition-colors hover:text-[#38BDF8] sm:overflow-x-auto sm:whitespace-nowrap sm:break-normal sm:text-[15px]"
              >
                {EMAIL_ADDRESS}
              </a>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={`mailto:${EMAIL_ADDRESS}`}
              className="btn-primary inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-[34px] @lg:flex-none"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Send Email</span>
            </a>
            <button
              type="button"
              onClick={() => handleCopy('email', EMAIL_ADDRESS, 'Email copied to clipboard')}
              aria-label="Copy email address"
              className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-[34px] ${
                copiedKey === 'email'
                  ? 'badge-completed'
                  : 'btn-secondary'
              }`}
            >
              {copiedKey === 'email' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>
        </article>

        {/* Row 3: Combined Phone & WhatsApp card */}
        <article className="contact-card surface-card surface-card-hover flex flex-col justify-between gap-3.5 rounded-2xl p-4 @sm:col-span-2 @lg:flex-row @lg:items-center">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/18 bg-gradient-to-b from-[#2be06f] to-[#199e4b] text-white shadow-md">
              <WhatsAppIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Phone &amp; WhatsApp
              </div>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-[#F1F5F9] sm:text-[15px]">
                  {PHONE_DISPLAY}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('phone', PHONE_DISPLAY, 'Phone number copied to clipboard')}
                  aria-label="Copy phone number"
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    copiedKey === 'phone'
                      ? 'badge-completed'
                      : 'btn-secondary'
                  }`}
                >
                  {copiedKey === 'phone' ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={`tel:${PHONE_TEL}`}
              className="btn-secondary inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium sm:min-h-[34px] @lg:flex-none"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-300" />
              <span>Call</span>
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="badge-completed inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-emerald-500/22 sm:min-h-[34px] @lg:flex-none"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </article>
      </div>

      {toastText && (
        <div role="status" aria-live="polite" className="flex justify-center pt-0.5">
          <div className="badge-completed inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{toastText}</span>
          </div>
        </div>
      )}
    </div>
  )
}
