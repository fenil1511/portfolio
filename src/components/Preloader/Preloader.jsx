import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const MIN_DISPLAY_MS = 4000

function preloadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve()
      return
    }
    const img = new Image()
    img.src = src
    if (img.complete) {
      if (typeof img.decode === 'function') {
        img.decode().then(resolve, resolve)
      } else {
        resolve()
      }
      return
    }
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(resolve, resolve)
      } else {
        resolve()
      }
    }
    img.onerror = resolve
  })
}

function waitForDocumentLoad() {
  let listener = null
  const promise = new Promise((resolve) => {
    if (document.readyState === 'complete') {
      resolve()
      return
    }
    listener = () => resolve()
    window.addEventListener('load', listener, { once: true })
  })
  return {
    promise,
    cleanup: () => {
      if (listener) {
        window.removeEventListener('load', listener)
        listener = null
      }
    },
  }
}

function waitForFonts() {
  if (typeof document === 'undefined' || !document.fonts?.ready) {
    return Promise.resolve()
  }
  return document.fonts.ready.then(
    () => undefined,
    () => undefined,
  )
}

function waitForNextFrames() {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(resolve)
    })
  })
}

export function Preloader({ wallpaperImage, onRevealStart, onComplete }) {
  const overlayRef = useRef(null)
  const eyebrowRef = useRef(null)
  const nameRef = useRef(null)
  const headlineRef = useRef(null)
  const ctaRef = useRef(null)
  const progressFillRef = useRef(null)
  const captionRef = useRef(null)
  const glowRef = useRef(null)
  const mountedAtRef = useRef(null)
  const revealFiredRef = useRef(false)
  const completeFiredRef = useRef(false)
  const [isExiting, setIsExiting] = useState(false)
  const [timelineDone, setTimelineDone] = useState(false)

  // Keep latest callbacks without restarting the readiness effect
  const onRevealStartRef = useRef(onRevealStart)
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onRevealStartRef.current = onRevealStart
    onCompleteRef.current = onComplete
  }, [onRevealStart, onComplete])

  // Synchronized 4-second welcome choreography (respects prefers-reduced-motion)
  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      return undefined
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => setTimelineDone(true),
      })

      // Ambient glow breathes gently in from 0s
      if (glowRef.current) {
        tl.fromTo(
          glowRef.current,
          { opacity: 0.35, scaleX: 0.92, scaleY: 0.92 },
          { opacity: 1, scaleX: 1, scaleY: 1, duration: 1.1, ease: 'power2.out' },
          0,
        )
      }

      // Synchronized thin progress bar fills smoothly across the 4-second welcome
      if (progressFillRef.current) {
        tl.fromTo(
          progressFillRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 3.95, ease: 'power1.inOut' },
          0,
        )
      }

      // 0–1s: Fade in "WELCOME TO"
      if (eyebrowRef.current) {
        tl.fromTo(
          eyebrowRef.current,
          { y: 6, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
          0.1,
        )
      }

      // Subtle workspace caption fades in gently below the progress bar
      if (captionRef.current) {
        tl.fromTo(
          captionRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.6 },
          0.25,
        )
      }

      // 1–2s: Reveal "Fenil Patel" with smooth fade-in and upward lift
      if (nameRef.current) {
        tl.fromTo(
          nameRef.current,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.78 },
          0.95,
        )
      }

      // 2–3s: Reveal headline
      if (headlineRef.current) {
        tl.fromTo(
          headlineRef.current,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72 },
          1.9,
        )
      }

      // 3–4s: Reveal "Let's explore my work." with subtle blue glow and hold briefly
      if (ctaRef.current) {
        tl.fromTo(
          ctaRef.current,
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.62 },
          2.95,
        )
      }
    }, overlayRef)

    return () => ctx.revert()
  }, [])

  // Wait for BOTH real essential asset readiness AND the 4-second minimum display duration
  useEffect(() => {
    if (mountedAtRef.current === null) {
      mountedAtRef.current = performance.now()
    }
    const startTime = mountedAtRef.current
    let cancelled = false
    let revealTimer = null

    const triggerReveal = () => {
      if (cancelled || revealFiredRef.current) return
      revealFiredRef.current = true
      onRevealStartRef.current?.()
    }

    const triggerComplete = () => {
      if (cancelled || completeFiredRef.current) return
      completeFiredRef.current = true
      onCompleteRef.current?.()
    }

    const beginExit = () => {
      if (cancelled) return
      setIsExiting(true)

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const overlayEl = overlayRef.current
      if (prefersReduced || !overlayEl) {
        triggerReveal()
        triggerComplete()
        return
      }

      // Start desktop reveal slightly into fade-out for a seamless dissolve
      revealTimer = window.setTimeout(triggerReveal, 140)

      gsap.to(overlayEl, {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: true,
        onComplete: () => {
          triggerReveal()
          triggerComplete()
        },
      })
    }

    const docLoad = waitForDocumentLoad()
    const elapsed = Math.max(0, performance.now() - startTime)
    const remainingMs = Math.max(0, MIN_DISPLAY_MS - elapsed)

    let minTimer = null
    const minDurationPromise = new Promise((resolve) => {
      minTimer = window.setTimeout(resolve, remainingMs)
    })

    const readinessPromise = Promise.all([
      preloadImage(wallpaperImage),
      docLoad.promise,
      waitForFonts(),
      waitForNextFrames(),
    ])

    Promise.all([readinessPromise, minDurationPromise]).then(() => {
      beginExit()
    })

    const overlayEl = overlayRef.current
    return () => {
      cancelled = true
      docLoad.cleanup()
      if (minTimer !== null) window.clearTimeout(minTimer)
      if (revealTimer !== null) window.clearTimeout(revealTimer)
      if (overlayEl) gsap.killTweensOf(overlayEl)
    }
  }, [wallpaperImage])

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label="Welcome to Fenil Patel — Preparing your workspace"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
      className={`fixed inset-0 z-[1200] flex flex-col items-center justify-center overflow-hidden bg-[#090B10]/[0.96] backdrop-blur-2xl ${
        isExiting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Subtle dark indigo / sky ambient lighting matching desktop aesthetic */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/[0.13] blur-[125px] sm:h-[540px] sm:w-[540px]" />
        <div className="absolute left-1/2 top-[44%] h-[220px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#38BDF8]/[0.07] blur-[95px]" />
      </div>

      {/* Centered personalized welcome sequence */}
      <div className="relative z-10 flex max-w-xl flex-col items-center px-6 text-center select-none">
        <p
          ref={eyebrowRef}
          className="text-[11px] font-medium uppercase tracking-[0.28em] text-indigo-200/75 sm:text-[12px]"
        >
          Welcome to
        </p>

        <h1
          ref={nameRef}
          className="mt-3 bg-gradient-to-b from-[#F1F5F9] via-[#E2E8F0] to-[#CBD5E1]/85 bg-clip-text text-[clamp(2.2rem,5.8vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-transparent drop-shadow-[0_12px_30px_rgba(0,0,0,0.65)]"
        >
          Fenil Patel
        </h1>

        <p
          ref={headlineRef}
          className="mt-3 text-[13px] font-normal tracking-[0.025em] text-[#CBD5E1]/90 sm:text-[15px]"
        >
          Aspiring Analyst | Turning Data into Actionable Insights
        </p>

        <p
          ref={ctaRef}
          className="mt-4 text-[13.5px] font-medium tracking-[0.03em] text-[#bae6fd] [text-shadow:0_0_20px_rgba(56,189,248,0.42)] sm:text-[14.5px]"
        >
          Let&apos;s explore my work.
        </p>

        {/* Thin progress bar synchronized with the 4-second welcome sequence */}
        <div
          aria-hidden="true"
          className="relative mt-8 h-[2.5px] w-52 overflow-hidden rounded-full bg-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.45)] sm:w-64"
        >
          <span
            ref={progressFillRef}
            style={{ transformOrigin: 'left center' }}
            className="block h-full w-full rounded-full bg-gradient-to-r from-indigo-400/80 via-[#38BDF8] to-indigo-300/90 shadow-[0_0_10px_rgba(56,189,248,0.4)]"
          />
          {timelineDone && !isExiting && (
            <span className="preloader-bar-sheen absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-white/60 to-transparent" />
          )}
        </div>

        <p
          ref={captionRef}
          className="mt-3 text-[11.5px] font-medium tracking-[0.04em] text-[#94A3B8]/90"
        >
          Preparing your workspace...
        </p>
      </div>
    </div>
  )
}
