import '@fontsource-variable/manrope/wght.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import './style.css'

const navigation = [...document.querySelectorAll<HTMLAnchorElement>('.section-nav a')]
const sections = navigation.map(link => document.getElementById(link.hash.slice(1)))
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

function syncNavigation() {
  const marker = Math.min(innerHeight * 0.36, 210)
  let active = 0
  sections.forEach((section, index) => {
    if (section && section.getBoundingClientRect().top <= marker) active = index
  })
  if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    active = navigation.length - 1
  }
  navigation.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}

let navFrame = 0
function scheduleNavigation() {
  cancelAnimationFrame(navFrame)
  navFrame = requestAnimationFrame(syncNavigation)
}
addEventListener('scroll', scheduleNavigation, { passive: true })
addEventListener('resize', scheduleNavigation)
addEventListener('pageshow', scheduleNavigation)
scheduleNavigation()

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      target.classList.add('reveal')
      revealObserver.unobserve(target)
    }
  }, { threshold: .12 })
  document.querySelectorAll('.section').forEach(section => revealObserver.observe(section))
}

const desktopPointer = matchMedia('(hover: hover) and (pointer: fine)')
const light = document.querySelector<HTMLElement>('.canvas-light')
const monogram = document.querySelector<HTMLElement>('[data-monogram]')
const supportsMotion = () => desktopPointer.matches && !reducedMotion.matches
let stopEffects: (() => void) | undefined
let starting = false
let effectsUnavailable = false
let animatedLogo = false

async function syncEffects() {
  if (!supportsMotion()) {
    stopEffects?.()
    stopEffects = undefined
    return
  }

  if (!light || !monogram || stopEffects || starting || effectsUnavailable) return
  starting = true
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', { alpha: true, antialias: false })
    if (!context) {
      effectsUnavailable = true
      return
    }
    const { startEffects } = await import('./effects')
    if (supportsMotion()) {
      stopEffects = startEffects(light, monogram, context, !animatedLogo)
      animatedLogo = true
    }
  } catch {
    effectsUnavailable = true
  } finally {
    starting = false
  }
}

function loadWhenIdle() {
  if ('requestIdleCallback' in window) window.requestIdleCallback(syncEffects, { timeout: 1500 })
  else setTimeout(syncEffects, 250)
}
if (document.readyState === 'complete') loadWhenIdle()
else addEventListener('load', loadWhenIdle, { once: true })
desktopPointer.addEventListener('change', syncEffects)
reducedMotion.addEventListener('change', syncEffects)
