import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'

import { GlassCard } from './liquid-glass/glass-card'
import { followGlass, GlassLayer, lightGlass, type GlassOptics } from './liquid-glass/glass-layer'

const silver = {
  tintColor: '#080808',
  borderColor: '#d1d1d6',
  saturation: 0,
  dispersion: 0,
  caustic: 0,
  cursorLight: false,
} satisfies GlassOptics

const panelOptics = { ...silver, light: 0.2, reflection: 0.28 }
const headerOptics = {
  ...silver,
  bendMode: 'bezel',
  bendDepth: 0.74,
  refraction: 2.2,
  rimShine: 0.45,
  borderAlpha: 0.25,
  borderWidth: 0.65,
  frostMix: 0.75,
  light: 0.54,
  mirror: 0,
  cursorLight: true,
} satisfies GlassOptics
const controlOptics = { ...silver, borderAlpha: 0.35, refraction: 1.38, light: 0.82, mirror: 0, cursorLight: true }
const lensOptics = {
  ...silver,
  bendMode: 'bezel',
  bendDepth: 0.83,
  refraction: 3.35,
  borderAlpha: 0.29,
  borderWidth: 0.85,
  rimShine: 0.88,
  zoom: 1.2,
  light: 0.58,
  reflection: 0.82,
  mirror: 0,
  dark: { tint: 0.1 },
} satisfies GlassOptics

const opticsByKind = {
  header: {
    material: 'clear',
    tint: 0.59,
    blur: 3,
    slack: { x: 120, y: 144, fixedWidth: true },
    optics: headerOptics,
  },
  control: { material: 'clear', tint: 0.59, blur: 1, optics: controlOptics },
  indicator: {
    material: 'clear',
    tint: 0.18,
    slack: { x: 128, y: 0, fixedWidth: true },
    optics: { ...controlOptics, tintColor: '#707070', borderAlpha: 0.24, refraction: 1.15 },
  },
  panel: { material: 'tinted', optics: panelOptics },
} as const

const root = document.querySelector('#glass-runtime')
const artwork = document.querySelector('#glass-art')
const header = document.querySelector('.header')
const surfaces = [...document.querySelectorAll<HTMLElement>('[data-glass-kind]')]

if (root && artwork) {
  header?.addEventListener('glass-follow', () => followGlass(header))
  const indicator = document.querySelector('.nav-indicator')
  indicator?.addEventListener('transitionstart', event => {
    if (event.propertyName === 'transform' || event.propertyName === 'width') followGlass(indicator)
  })
  for (const surface of surfaces.filter(surface => surface.dataset.glassKind === 'control')) {
    const link = surface.closest('a')
    link?.addEventListener('pointerdown', () => lightGlass(surface), { passive: true })
    link?.addEventListener('transitionstart', event => {
      if (event.target === link && (event.propertyName === 'transform' || event.propertyName === 'scale')) followGlass(surface)
    })
  }
  createRoot(root).render(
    <>
      {createPortal(
        <>
          <GlassCard className="glass-lens rounded-[999px]" tint={0.16} blur={0} optics={lensOptics} />
          <GlassCard className="glass-satellite rounded-[999px]" tint={0.26} blur={0} optics={lensOptics} />
        </>,
        artwork,
      )}
      {surfaces.map((surface, index) => {
        const kind = surface.dataset.glassKind as keyof typeof opticsByKind
        return createPortal(
          <GlassLayer {...opticsByKind[kind]} swell={false} pull={false} />,
          surface,
          index,
        )
      })}
    </>,
  )
}
