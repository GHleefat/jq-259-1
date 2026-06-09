import { mulberry32, hexToRgb } from "./canvasUtils";

export function generateNoiseTexture(
  width: number,
  height: number,
  seed: number,
): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;
  const rand = mulberry32(seed);

  for (let i = 0; i < data.length; i += 4) {
    const v = Math.floor(rand() * 255);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  return imgData;
}

export function applyDyeEffects(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
) {
  const rand = mulberry32(seed + 99);

  ctx.save();
  ctx.filter = "blur(2.5px)";
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = width;
  tempCanvas.height = height;
  const tempCtx = tempCanvas.getContext("2d")!;
  tempCtx.drawImage(ctx.canvas, 0, 0);
  ctx.filter = "none";

  const original = ctx.getImageData(0, 0, width, height);
  const blurred = tempCtx.getImageData(0, 0, width, height);
  const out = ctx.createImageData(width, height);
  const srcA = original.data;
  const srcB = blurred.data;
  const dst = out.data;

  for (let i = 0; i < dst.length; i += 4) {
    const nx = ((i / 4) % width) / width;
    const ny = Math.floor(i / 4 / width) / height;
    const noiseVal = valueNoise(nx * 6, ny * 6, seed);
    const crackNoise = valueNoise(nx * 22, ny * 22, seed + 11);
    const fineNoise = valueNoise(nx * 60, ny * 60, seed + 33);

    const mixT = 0.55 + noiseVal * 0.25 + (crackNoise - 0.5) * 0.4;
    const t = Math.max(0, Math.min(1, mixT));

    const origAlpha = srcA[i + 3] / 255;
    const blurAlpha = srcB[i + 3] / 255;

    if (origAlpha < 0.02 && blurAlpha < 0.03) {
      dst[i] = srcA[i];
      dst[i + 1] = srcA[i + 1];
      dst[i + 2] = srcA[i + 2];
      dst[i + 3] = srcA[i + 3];
      continue;
    }

    const r = srcA[i] * (1 - t) + srcB[i] * t;
    const g = srcA[i + 1] * (1 - t) + srcB[i + 1] * t;
    const b = srcA[i + 2] * (1 - t) + srcB[i + 2] * t;
    const a = Math.max(srcA[i + 3], srcB[i + 3]);

    const intensityMod = 0.72 + fineNoise * 0.55 + (rand() - 0.5) * 0.12;
    const crackThreshold = 0.42 + noiseVal * 0.2;
    const isCrack = crackNoise < crackThreshold - 0.08 && origAlpha > 0.15;
    const crackMod = isCrack ? 0.55 + rand() * 0.25 : 1;

    dst[i] = Math.max(0, Math.min(255, r * intensityMod * crackMod));
    dst[i + 1] = Math.max(0, Math.min(255, g * intensityMod * crackMod));
    dst[i + 2] = Math.max(0, Math.min(255, b * intensityMod * crackMod));
    dst[i + 3] = a;
  }

  ctx.putImageData(out, 0, 0);

  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 120; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 15 + rand() * 45;
    const angle = rand() * Math.PI * 2;
    ctx.strokeStyle = rand() > 0.5 ? "#ffffff" : "#000000";
    ctx.lineWidth = 0.4 + rand() * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

function valueNoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;

  const v00 = randCell(xi, yi, seed);
  const v10 = randCell(xi + 1, yi, seed);
  const v01 = randCell(xi, yi + 1, seed);
  const v11 = randCell(xi + 1, yi + 1, seed);

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x1 = v00 * (1 - u) + v10 * u;
  const x2 = v01 * (1 - u) + v11 * u;
  return x1 * (1 - v) + x2 * v;
}

function randCell(x: number, y: number, seed: number): number {
  const h =
    Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ (seed | 0);
  const n = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function applyClothTextureOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
) {
  const rand = mulberry32(seed + 777);
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.06;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = 225 + Math.floor(rand() * 30);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v - 8;
  }
  ctx.putImageData(imgData, 0, 0);
  ctx.restore();
}

export function mixColorAtPoint(
  existing: { r: number; g: number; b: number; a: number },
  incomingHex: string,
  incomingAlpha: number,
): { r: number; g: number; b: number; a: number } {
  const { r, g, b } = hexToRgb(incomingHex);
  const newA = existing.a + incomingAlpha * (1 - existing.a);
  if (newA < 0.001) return existing;
  const inv = 1 / newA;
  return {
    r: (existing.r * existing.a + r * incomingAlpha * (1 - existing.a)) * inv,
    g: (existing.g * existing.a + g * incomingAlpha * (1 - existing.a)) * inv,
    b: (existing.b * existing.a + b * incomingAlpha * (1 - existing.a)) * inv,
    a: newA,
  };
}
