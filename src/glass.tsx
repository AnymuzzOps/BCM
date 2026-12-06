import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'

import { GlassCard } from './liquid-glass/glass-card'
import { GlassLayer, type GlassOptics } from './liquid-glass/glass-layer'

const silver = {
  tintColor: '#080808',
  borderColor: '#d1d1d6',
  saturation: 0,
  dispersion: 0,
  caustic: 0,
  cursorLight: false,
} satisfies GlassOptics

const panelOptics = { ...silver, light: 0.32, reflection: 0.48 }
const headerOptics = { ...silver, borderAlpha: 0.38, refraction: 0.95, light: 0.55, mirror: 0 }
const controlOptics = { ...silver, borderAlpha: 0.48, refraction: 1.15, light: 0.9, mirror: 0, cursorLight: true }
const lensOptics = {
  ...silver,
  bendMode: 'bezel',
  bendDepth: 0.69,
  refraction: 2.8,
  borderAlpha: 0.45,
  borderWidth: 1.35,
  rimShine: 0.8,
  zoom: 1.14,
  light: 0.72,
  reflection: 1.2,
  mirror: 0,
  dark: { tint: 0.16 },
} satisfies GlassOptics

const opticsByKind = {
  header: { material: 'clear', tint: 0.74, blur: 5, optics: headerOptics },
  control: { material: 'clear', tint: 0.68, blur: 1, optics: controlOptics },
  panel: { material: 'tinted', optics: panelOptics },
} as const

const root = document.querySelector('#glass-runtime')
const artwork = document.querySelector('#glass-art')
const surfaces = [...document.querySelectorAll<HTMLElement>('[data-glass-kind]')]

if (root && artwork) {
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
