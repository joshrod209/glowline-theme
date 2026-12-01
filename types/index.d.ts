export type Phase = 'idle' | 'working' | 'done'
export type Tune = { glow: number; speed: number; tail: number }

declare module 'claude-code' {
  interface PluginState {
    'glowline-theme': { phase: Phase; tune: Tune }
  }
}
