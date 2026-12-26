export function getOriginRect(originHint, appId, preferDock = false) {
  const candidates = preferDock
    ? [`dock-${appId}`, originHint, `desktop-${appId}`]
    : [originHint, `dock-${appId}`, `desktop-${appId}`]

  for (const key of candidates) {
    if (!key) continue
    const el = document.querySelector(`[data-launch-origin="${key}"]`)
    if (el) {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        return rect
      }
    }
  }

  const vw = window.innerWidth
  const vh = window.innerHeight
  return {
    left: vw / 2 - 28,
    top: vh - 56,
    width: 56,
    height: 36,
    right: vw / 2 + 28,
    bottom: vh - 20,
  }
}

export function getWindowToOriginTransform(windowEl, originRect) {
  // Use layout box (offset*) so active GSAP transforms never skew the target delta
  const winLeft = windowEl.offsetLeft
  const winTop = windowEl.offsetTop
  const winWidth = Math.max(windowEl.offsetWidth, 1)
  const winHeight = Math.max(windowEl.offsetHeight, 1)

  const winCenterX = winLeft + winWidth / 2
  const winCenterY = winTop + winHeight / 2
  const targetCenterX = originRect.left + originRect.width / 2
  const targetCenterY = originRect.top + originRect.height / 2

  const dx = targetCenterX - winCenterX
  const dy = targetCenterY - winCenterY

  const scaleX = Math.max(0.06, Math.min(0.42, originRect.width / winWidth))
  const scaleY = Math.max(0.06, Math.min(0.42, originRect.height / winHeight))

  return { dx, dy, scaleX, scaleY }
}

export function getGenieSkew(dx) {
  if (Math.abs(dx) < 30) return 0
  return Math.max(-14, Math.min(14, (dx / Math.max(window.innerWidth, 1)) * -26))
}
