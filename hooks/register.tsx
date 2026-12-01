import { atom, read, update } from 'claude-code'
import type { Register, ThemeSetArgs } from 'claude-code'

type Hex = `#${string}`
type VPath = { d: string; color: Hex; strokeWidth?: number }

import type { Phase, Tune } from '../types'
import { makeColors } from './make-colors.js'

// Glowline v3: pure black. The light lives on the conversation itself:
// your bubbles carry a spectrum rim with a comet on the corner, tool rows a
// faint spectrum underline, and while Claude works a comet sweeps the top
// edge of the window, then flashes once when the reply lands.

const DEFAULT_TUNE: Tune = { glow: 0.6, speed: 2.4, tail: 0.45 }
const LIMITS = { glow: [0.1, 1], speed: [0.8, 8], tail: [0.1, 0.8] } as const

const phase = atom({ plugin: 'glowline-theme', key: 'phase' } as const, 'idle' as Phase)
const tune = atom({ plugin: 'glowline-theme', key: 'tune' } as const, DEFAULT_TUNE)

// ---- colors -----------------------------------------------------------------
const { theme, problems } = makeColors({
  label: 'Glowline',
  only: 'dark',
  roles: { accent: '#b36bff', danger: '#ff4d6a', success: '#7dffc4', warning: '#ff9a3c', pro: '#ff4d8d' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#000000',
        'surface-1': '#030304',
        'surface-2': '#070709',
        'surface-3': '#0c0c0f',
        'text-primary': '#f4f4f7',
        'text-secondary': '#b4b4c2',
        'text-muted': '#7d7d8c',
      },
    },
  },
})

const SPEC6 = ['#ff9a3c', '#ff4d8d', '#b36bff', '#5b8cff', '#36e3ff', '#ffd86b']
const BODY: Hex = "#09090e"

// ---- tool rows: dark glass with a dim spectrum underline ----------------------
const TW = 96
const TH = 32
const toolPaths: VPath[] = [
  { d: `M8 1H${TW - 8}A7 7 0 0 1 ${TW - 1} 8V${TH - 8}A7 7 0 0 1 ${TW - 8} ${TH - 1}H8A7 7 0 0 1 1 ${TH - 8}V8A7 7 0 0 1 8 1Z`, color: '#07070b' },
  { d: `M12 ${TH - 1.5}H32`, color: '#ff4d8d66', strokeWidth: 1 },
  { d: `M32 ${TH - 1.5}H64`, color: '#b36bff66', strokeWidth: 1 },
  { d: `M64 ${TH - 1.5}H${TW - 12}`, color: '#36e3ff66', strokeWidth: 1 },
]

const AMBIENT = [
  { y: 170, rot: 7, dur: 42, delay: -4 },
  { y: 560, rot: -5, dur: 50, delay: -22 },
  { y: 880, rot: 10, dur: 58, delay: -37 },
]

// ---- the scene: pure black, a comet across the top edge while working ---------
function scene(p: Phase, t: Tune): string {
  const g = t.glow
  const L = Math.round(160 + t.tail * 520)
  const loop = [...SPEC6, SPEC6[0] ?? '#ff9a3c', ...SPEC6, SPEC6[0] ?? '#ff9a3c']
  const stops = loop.map((c, i) => `<stop offset="${r2(i / (loop.length - 1))}" stop-color="${c}"/>`).join('')
  const line =
    p === 'idle'
      ? ''
      : `<g class="${p === 'done' ? 'flash' : 'line'}"><g class="drift"><rect x="0" y="0" width="200%" height="14" fill="url(#h)" filter="url(#soft)"/><rect x="0" y="0" width="200%" height="1.5" fill="url(#h)"/></g></g>`
  const comet =
    p === 'working'
      ? `<g class="cm"><rect x="${-L}" y="-4" width="${L}" height="10" rx="5" fill="url(#ct)" filter="url(#soft)" opacity=".8"/><rect x="${-L}" y="0" width="${L}" height="2.5" rx="1.25" fill="url(#ct)"/><circle cx="0" cy="1.5" r="22" fill="url(#halo)"/><circle cx="0" cy="1.5" r="3" fill="#ffffff"/></g>`
      : ''
  // Ambient: three faint comets drifting across the black on long, slow paths,
  // each visible for a stretch and then gone, so the ground still reads as black.
  const ambOpacity = r2(Math.min(0.95, 0.32 + g * 0.4 + (p === 'working' ? 0.1 : 0)))
  const AL = 340
  const ambient = AMBIENT.map(
    a =>
      `<g transform="translate(0 ${a.y}) rotate(${a.rot})"><g class="am" style="animation-duration:${a.dur}s;animation-delay:${a.delay}s"><rect x="${-AL}" y="-3" width="${AL}" height="6" rx="3" fill="url(#ct)" filter="url(#amb)"/><rect x="${-AL}" y="-1" width="${AL}" height="2" rx="1" fill="url(#ct)"/><circle cx="0" cy="0" r="16" fill="url(#halo)"/><circle cx="0" cy="0" r="2.4" fill="#ffffff"/></g></g>`,
  ).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>
.amb{opacity:${ambOpacity}}
.am{transform-box:view-box;opacity:0;animation:am 40s linear infinite}
@keyframes am{0%{transform:translateX(-520px);opacity:0}2%{opacity:1}33%{opacity:1}40%{transform:translateX(2000px);opacity:0}100%{transform:translateX(2000px);opacity:0}}
@media (prefers-reduced-motion: reduce){.am{animation:none;display:none}}
.drift{transform-box:fill-box;animation:drift 30s linear infinite}
.line{opacity:${r2(0.25 + g * 0.3)}}
.flash{opacity:0;animation:flash 1.6s cubic-bezier(.2,.7,.3,1)}
.cm{transform-box:view-box;animation:cm ${r2(t.speed * 1.5)}s cubic-bezier(.45,0,.55,1) infinite}
@keyframes drift{to{transform:translateX(-50%)}}
@keyframes flash{0%{opacity:${r2(Math.min(1, 0.5 + g))}}100%{opacity:0}}
@keyframes cm{from{transform:translateX(-40px)}to{transform:translateX(calc(100% + ${L}px))}}
@media (prefers-reduced-motion: reduce){.drift,.flash{animation:none}.cm{display:none}}
</style>
<defs>
<linearGradient id="h" x1="0" y1="0" x2="1" y2="0">${stops}</linearGradient>
<linearGradient id="ct" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9a3c" stop-opacity="0"/><stop offset=".3" stop-color="#ff4d8d" stop-opacity=".7"/><stop offset=".55" stop-color="#b36bff"/><stop offset=".75" stop-color="#5b8cff"/><stop offset=".9" stop-color="#36e3ff"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".35" stop-color="#d8d0ff" stop-opacity=".45"/><stop offset="1" stop-color="#b9a8ff" stop-opacity="0"/></radialGradient>
<filter id="soft" x="-10%" y="-300%" width="120%" height="700%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="amb" x="-10%" y="-400%" width="120%" height="900%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>
<rect width="100%" height="100%" fill="#000000"/>
<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"><g class="amb">${ambient}</g></svg>
${line}
${comet}
</svg>`
}

// The Claude desktop app (7.37095) accepts an animated scene but never asks
// for it to be drawn, and then paints none of the look. Until it does, Glowline
// uses a still ground: black with three faint spectrum streaks. Set USE_SCENE
// to true to try the animated scene again on a later app.
const USE_SCENE = false
const STILL_GROUND = {
  vector: {
    viewBox: [256, 160],
    paths: [
      { d: 'M0 0H256V160H0Z', color: '#000000' },
      { d: 'M-10 40L120 22', color: '#ff4d8d38', strokeWidth: 1.5 },
      { d: 'M60 112L230 84', color: '#b36bff33', strokeWidth: 1.5 },
      { d: 'M150 150L270 128', color: '#36e3ff2e', strokeWidth: 1.5 },
    ],
  },
} as const
const SCENE_BACKDROP = { scene: 'glowline', glass: { blur: 6, tint: '#000000', opacity: 0.4 } } as const

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: USE_SCENE ? SCENE_BACKDROP : STILL_GROUND,
  style: {
    Text: { fontFamily: ['sans'] },
    Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: -0.5 },
    // Still dark glass: a whisper of the spectrum running across it, one soft
    // hairline border. The moving light lives in the backdrop, not here.
    UserMessage: {
      color: '#f4f4f7',
      backgroundColor: BODY,
      borderColor: '#ffffff1a',
      borderWidth: 1,
      radius: 20,
      paddingX: 16,
      paddingY: 10,
      fill: { gradient: { angle: 100, stops: ['#ff9a3c17', '#ff4d8d14', '#b36bff14', '#5b8cff14', '#36e3ff12'] } },
    },
    ToolUse: {
      fontFamily: ['code'],
      color: '#b4b4c2',
      backgroundColor: '#07070b',
      paddingX: 10,
      paddingY: 6,
      fill: { vector: { viewBox: [TW, TH], slice: [10, 32, 10, 32], paths: toolPaths } },
    },
  },
}
// Fallback if this build refuses the vector fills: plain bubbles, same scene.
const PLAIN: ThemeSetArgs = {
  ...LOOK,
  style: {
    ...LOOK.style,
    UserMessage: { color: '#f4f4f7', backgroundColor: '#0e0e14', borderColor: '#2a2140', borderWidth: 1, radius: 20, paddingX: 16, paddingY: 10 },
    ToolUse: { fontFamily: ['code'], color: '#b4b4c2', backgroundColor: '#0a0a10', radius: 12, paddingX: 10, paddingY: 6 },
  },
}
const BASE: ThemeSetArgs = { colors: theme, overrideColorScheme: 'dark', backdrop: LOOK.backdrop }

// ---- orbit loader for the working row ------------------------------------------
const ORBIT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
<style>.o{transform-origin:12px 12px;animation:o 1.4s linear infinite}@keyframes o{to{transform:rotate(360deg)}}@media (prefers-reduced-motion: reduce){.o{animation:none}}</style>
<defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d8d" stop-opacity="0"/><stop offset=".5" stop-color="#b36bff"/><stop offset="1" stop-color="#36e3ff"/></linearGradient></defs>
<circle cx="12" cy="12" r="8" fill="none" stroke="#22222c" stroke-width="2"/>
<g class="o"><circle cx="12" cy="12" r="8" fill="none" stroke="url(#t)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="19 31.3"/><circle cx="20" cy="12" r="1.8" fill="#ffffff"/></g>
</svg>`

const r2 = (n: number) => Math.round(n * 100) / 100

function clamp(key: keyof Tune, n: number): number {
  const [lo, hi] = LIMITS[key]
  return Math.min(hi, Math.max(lo, n))
}

export const register: Register = on => {
  let settle: { cancel: () => void } | undefined

  on('session.start', async ($, e, next) => {
    const saved = (await $.store.get('tune')) as Partial<Tune> | undefined
    await update($, tune, () => ({ ...DEFAULT_TUNE, ...(saved ?? {}) }))
    await update($, phase, () => 'idle')

    if (USE_SCENE) await $.command.register({
      name: 'glowline',
      description: 'Tune the Glowline look: /glowline glow 0.6 speed 2.4 tail 0.45, or /glowline reset',
    })

    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    let set
    try {
      set = await $.theme.set(LOOK)
    } catch (error) {
      $.ui.log(`glowline: ${String(error)}`)
      try {
        set = await $.theme.set(PLAIN)
      } catch (error2) {
        $.ui.log(`glowline: ${String(error2)}`)
        set = await $.theme.set(BASE)
      }
    }
    $.ui.status(undefined)
    if (!set.isDrawn) {
      $.ui.log(`glowline: ${set.reason}`)
    }
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      settle?.cancel()
      await update($, phase, () => 'working')
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      await update($, phase, () => (e.isAborted ? 'idle' : 'done'))
      settle?.cancel()
      settle = $.clock.after(1800, () => {
        void update($, phase, p => (p === 'done' ? 'idle' : p))
      })
    }
    return next(e)
  })

  on('command.run', { command: 'glowline' }, async ($, e) => {
    const words = e.args.trim().toLowerCase().split(/\s+/).filter(Boolean)
    let next: Tune = await read($, tune)
    if (words[0] === 'reset') {
      next = DEFAULT_TUNE
    } else {
      for (let i = 0; i + 1 < words.length; i += 2) {
        const key = words[i] as keyof Tune
        const n = Number(words[i + 1])
        if (key in LIMITS && Number.isFinite(n)) {
          next = { ...next, [key]: clamp(key, n) }
        }
      }
    }
    await update($, tune, () => next)
    await $.store.set('tune', next)
    return {
      text: `Glowline: glow ${next.glow}, speed ${next.speed}s, tail ${next.tail}. Ranges: glow 0.1-1, speed 0.8-8, tail 0.1-0.8.`,
    }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const p = await read($, phase)
    const t = await read($, tune)
    return <Svg source={scene(p, t)} alt="Pure black, with a spectrum comet across the top edge while Claude works" isInteractive />
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }
    const { Box, Svg } = $.ui.resolve(e)
    const row = await next(e)
    return (
      <Box flexDirection="row" alignItems="center" gap={1}>
        <Svg source={ORBIT} alt="Working" width={18} height={18} isInteractive />
        {row}
      </Box>
    )
  })
}
