export function createOffscreenCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '')
  const bigint = parseInt(
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h,
    16,
  )
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  }
}

export function rgba(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function drawSoftCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  opacity: number = 1,
) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  const { r, g, b } = hexToRgb(color)
  gradient.addColorStop(0, `rgba(${r},${g},${b},${0.85 * opacity})`)
  gradient.addColorStop(0.5, `rgba(${r},${g},${b},${0.45 * opacity})`)
  gradient.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

export function drawClothBase(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
) {
  ctx.fillStyle = '#faf6ed'
  ctx.fillRect(0, 0, width, height)

  const imgData = ctx.getImageData(0, 0, width, height)
  const data = imgData.data
  const rand = mulberry32(seed)
  for (let i = 0; i < data.length; i += 4) {
    const n = (rand() - 0.5) * 14
    data[i] = Math.max(0, Math.min(255, data[i] + n))
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n))
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n - 2))
  }
  ctx.putImageData(imgData, 0, 0)

  ctx.globalAlpha = 0.06
  for (let i = 0; i < 120; i++) {
    const x = rand() * width
    const y = rand() * height
    const len = 20 + rand() * 60
    const angle = rand() * Math.PI
    ctx.strokeStyle = rand() > 0.5 ? '#c9b99a' : '#d6c9a8'
    ctx.lineWidth = 0.5 + rand() * 0.8
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}
