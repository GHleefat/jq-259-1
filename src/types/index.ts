export type FoldType = 'half' | 'fan' | 'crumple'

export interface FoldPoint {
  x: number
  y: number
  opacity: number
}

export interface DyeColor {
  id: string
  hex: string
  name: string
}

export interface BrushStroke {
  x: number
  y: number
  color: string
  size: number
}

export type AppPhase = 'folding' | 'dyeing' | 'unfolding' | 'done'

export interface FoldConfig {
  type: FoldType
  segments: number
  seed: number
}

export interface DyeState {
  phase: AppPhase
  foldType: FoldType
  colors: DyeColor[]
  activeColorIndex: number
  brushSize: number
  strokes: BrushStroke[]
  unfoldProgress: number
  resultImageUrl: string | null
  seed: number
}
