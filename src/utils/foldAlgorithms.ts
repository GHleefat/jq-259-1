import type { FoldType, FoldPoint } from "@/types";
import { mulberry32 } from "./canvasUtils";

export interface FoldMappingOptions {
  width: number;
  height: number;
  seed: number;
}

export function foldMap(
  x: number,
  y: number,
  type: FoldType,
  opts: FoldMappingOptions,
): FoldPoint[] {
  switch (type) {
    case "half":
      return halfFold(x, y, opts);
    case "fan":
      return fanFold(x, y, opts);
    case "crumple":
      return crumpleFold(x, y, opts);
  }
}

function halfFold(
  x: number,
  y: number,
  { width }: FoldMappingOptions,
): FoldPoint[] {
  const halfW = width / 2;
  if (x <= halfW) {
    return [
      { x, y, opacity: 1 },
      { x: width - x, y, opacity: 1 },
    ];
  }
  return [
    { x, y, opacity: 1 },
    { x: width - x, y, opacity: 1 },
  ];
}

function fanFold(
  x: number,
  y: number,
  { width, height, seed }: FoldMappingOptions,
): FoldPoint[] {
  const cx = width / 2;
  const cy = height / 2;
  const segments = 8;
  const rand = mulberry32(seed + 17);

  const dx = x - cx;
  const dy = y - cy;
  const angle = Math.atan2(dy, dx);
  const radius = Math.sqrt(dx * dx + dy * dy);

  const points: FoldPoint[] = [];
  for (let i = 0; i < segments; i++) {
    const baseAngle = (i / segments) * Math.PI * 2;
    let segAngle: number;
    if (i % 2 === 0) {
      segAngle = baseAngle + angle;
    } else {
      segAngle = baseAngle - angle;
    }
    const wobble = (rand() - 0.5) * 0.08;
    const nx = cx + Math.cos(segAngle + wobble) * radius;
    const ny = cy + Math.sin(segAngle + wobble) * radius;
    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
      points.push({ x: nx, y: ny, opacity: 0.92 + rand() * 0.08 });
    }
  }
  return points;
}

function crumpleFold(
  x: number,
  y: number,
  { width, height, seed }: FoldMappingOptions,
): FoldPoint[] {
  const rand = mulberry32(seed + 42);
  const cx = width / 2;
  const cy = height / 2;

  const centers: { x: number; y: number }[] = [];
  const centerCount = 4;
  for (let i = 0; i < centerCount; i++) {
    centers.push({
      x: width * (0.2 + rand() * 0.6),
      y: height * (0.2 + rand() * 0.6),
    });
  }
  centers.push({ x: cx, y: cy });

  const points: FoldPoint[] = [{ x, y, opacity: 1 }];

  for (const c of centers) {
    const dx = x - c.x;
    const dy = y - c.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = Math.sqrt(width * width + height * height) * 0.4;
    if (dist < maxDist) {
      const influence = 1 - dist / maxDist;
      const mirrorAngle = Math.atan2(dy, dx) + Math.PI * (0.8 + rand() * 0.4);
      const mirrorDist = dist * (0.7 + rand() * 0.6);
      const mx = c.x + Math.cos(mirrorAngle) * mirrorDist;
      const my = c.y + Math.sin(mirrorAngle) * mirrorDist;
      if (mx >= 0 && mx < width && my >= 0 && my < height) {
        points.push({
          x: mx + (rand() - 0.5) * 12,
          y: my + (rand() - 0.5) * 12,
          opacity: 0.65 * influence + 0.2,
        });
      }

      const rotAngle = Math.atan2(dy, dx) + Math.PI * 0.5;
      const rx = c.x + Math.cos(rotAngle) * dist;
      const ry = c.y + Math.sin(rotAngle) * dist;
      if (rx >= 0 && rx < width && ry >= 0 && ry < height) {
        points.push({
          x: rx + (rand() - 0.5) * 8,
          y: ry + (rand() - 0.5) * 8,
          opacity: 0.55 * influence + 0.15,
        });
      }
    }
  }

  return points;
}

export function drawFoldGuides(
  ctx: CanvasRenderingContext2D,
  type: FoldType,
  width: number,
  height: number,
  seed: number,
) {
  ctx.save();
  ctx.strokeStyle = "rgba(120, 90, 60, 0.18)";
  ctx.fillStyle = "rgba(120, 90, 60, 0.04)";
  ctx.lineWidth = 1;

  const cx = width / 2;
  const cy = height / 2;
  const rand = mulberry32(seed);

  switch (type) {
    case "half": {
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.stroke();

      ctx.fillRect(0, 0, cx, height);

      ctx.strokeStyle = "rgba(80, 50, 30, 0.28)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 2, 4);
      ctx.lineTo(cx + 2, height - 4);
      ctx.stroke();

      ctx.save();
      ctx.globalAlpha = 0.15;
      for (let i = 0; i < 20; i++) {
        const y = rand() * height;
        ctx.strokeStyle = "#7a5230";
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(cx - 10 - rand() * 30, y);
        ctx.lineTo(cx - 2, y + (rand() - 0.5) * 4);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "fan": {
      const segments = 8;
      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        const x2 = cx + Math.cos(angle) * width;
        const y2 = cy + Math.sin(angle) * height;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      for (let i = 0; i < segments; i += 2) {
        const a1 = (i / segments) * Math.PI * 2;
        const a2 = ((i + 1) / segments) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, Math.max(width, height), a1, a2);
        ctx.closePath();
        ctx.fill();
      }

      ctx.strokeStyle = "rgba(80, 50, 30, 0.25)";
      ctx.lineWidth = 2.5;
      for (let r = 40; r < Math.max(width, height); r += 60) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.globalAlpha = 0.3 - r / 2000;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case "crumple": {
      const centers: { x: number; y: number; r: number }[] = [];
      for (let i = 0; i < 5; i++) {
        centers.push({
          x: width * (0.18 + rand() * 0.64),
          y: height * (0.18 + rand() * 0.64),
          r: 50 + rand() * 100,
        });
      }

      for (const c of centers) {
        const grd = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
        grd.addColorStop(0, "rgba(100, 70, 40, 0.12)");
        grd.addColorStop(1, "rgba(100, 70, 40, 0)");
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = "rgba(90, 60, 30, 0.22)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 35; i++) {
        const c = centers[Math.floor(rand() * centers.length)];
        const angle = rand() * Math.PI * 2;
        const r1 = c.r * (0.2 + rand() * 0.3);
        const r2 = c.r * (0.6 + rand() * 0.4);
        ctx.beginPath();
        ctx.moveTo(c.x + Math.cos(angle) * r1, c.y + Math.sin(angle) * r1);
        const midAngle = angle + (rand() - 0.5) * 0.6;
        ctx.quadraticCurveTo(
          c.x + Math.cos(midAngle) * ((r1 + r2) / 1.6),
          c.y + Math.sin(midAngle) * ((r1 + r2) / 1.6),
          c.x + Math.cos(angle + (rand() - 0.5) * 0.8) * r2,
          c.y + Math.sin(angle + (rand() - 0.5) * 0.8) * r2,
        );
        ctx.stroke();
      }
      break;
    }
  }
  ctx.restore();
}
