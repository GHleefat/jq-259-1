import { create } from 'zustand'
import type { DyeState, FoldType, BrushStroke, DyeColor } from '@/types'

const PRESET_COLORS: DyeColor[] = [
  { id: 'indigo', hex: '#1e3a8a', name: '靛蓝' },
  { id: 'madder', hex: '#b91c1c', name: '茜草红' },
  { id: 'sophora', hex: '#ca8a04', name: '槐花黄' },
  { id: 'gromwell', hex: '#6d28d9', name: '紫草紫' },
  { id: 'indigo-light', hex: '#0ea5e9', name: '天蓝' },
  { id: 'tea', hex: '#92400e', name: '茶褐' },
  { id: 'sage', hex: '#15803d', name: '松绿' },
  { id: 'charcoal', hex: '#292524', name: '墨黑' },
]

const defaultColors = (): DyeColor[] => [PRESET_COLORS[0], PRESET_COLORS[1]]

function randomSeed(): number {
  return Math.floor(Math.random() * 100000)
}

export const useTieDyeStore = create<DyeState & {
  setFoldType: (type: FoldType) => void
  setActiveColor: (index: number) => void
  setColorCount: (count: 2 | 3) => void
  replaceColor: (index: number, color: DyeColor) => void
  setBrushSize: (size: number) => void
  addStroke: (stroke: BrushStroke) => void
  undoStroke: () => void
  clearStrokes: () => void
  startUnfold: () => void
  setUnfoldProgress: (p: number) => void
  finishUnfold: (url: string) => void
  reset: () => void
}>((set, get) => ({
  phase: 'folding',
  foldType: 'half',
  colors: defaultColors(),
  activeColorIndex: 0,
  brushSize: 24,
  strokes: [],
  unfoldProgress: 0,
  resultImageUrl: null,
  seed: randomSeed(),

  setFoldType: (type) => {
    const { phase } = get()
    if (phase === 'unfolding') return
    set({ foldType: type, phase: 'dyeing', strokes: [], seed: randomSeed() })
  },

  setActiveColor: (index) => set({ activeColorIndex: index }),

  setColorCount: (count) => {
    const { colors } = get()
    if (count === 2) {
      set({ colors: colors.slice(0, 2), activeColorIndex: 0 })
    } else if (count === 3 && colors.length < 3) {
      const usedIds = new Set(colors.map((c) => c.id))
      const nextColor = PRESET_COLORS.find((c) => !usedIds.has(c.id)) || PRESET_COLORS[2]
      set({ colors: [...colors, nextColor] })
    }
  },

  replaceColor: (index, color) => {
    const { colors } = get()
    const next = [...colors]
    next[index] = color
    set({ colors: next })
  },

  setBrushSize: (size) => set({ brushSize: size }),

  addStroke: (stroke) => {
    const { phase } = get()
    if (phase !== 'dyeing' && phase !== 'folding') return
    set((s) => ({ strokes: [...s.strokes, stroke], phase: 'dyeing' }))
  },

  undoStroke: () => {
    set((s) => ({ strokes: s.strokes.slice(0, Math.max(0, s.strokes.length - 50)) }))
  },

  clearStrokes: () => set({ strokes: [] }),

  startUnfold: () => set({ phase: 'unfolding', unfoldProgress: 0, seed: randomSeed() }),

  setUnfoldProgress: (p) => set({ unfoldProgress: p }),

  finishUnfold: (url) => set({ phase: 'done', resultImageUrl: url, unfoldProgress: 1 }),

  reset: () =>
    set({
      phase: 'folding',
      strokes: [],
      unfoldProgress: 0,
      resultImageUrl: null,
      seed: randomSeed(),
    }),
}))

export { PRESET_COLORS }
