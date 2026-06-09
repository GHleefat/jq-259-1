import { useEffect, useRef, useCallback } from "react";
import { useTieDyeStore } from "@/store/useTieDyeStore";
import type { FoldType } from "@/types";
import {
  drawClothBase,
  drawSoftCircle,
  createOffscreenCanvas,
  easeOutCubic,
  mulberry32,
} from "@/utils/canvasUtils";
import { foldMap, drawFoldGuides } from "@/utils/foldAlgorithms";
import { applyDyeEffects, applyClothTextureOverlay } from "@/utils/dyeEffects";

const CANVAS_SIZE = 600;

export function useTieDyeEngine() {
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dyeLayerRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const {
    foldType,
    strokes,
    phase,
    unfoldProgress,
    seed,
    addStroke,
    setUnfoldProgress,
    finishUnfold,
    brushSize,
    colors,
    activeColorIndex,
  } = useTieDyeStore();

  const initDyeLayer = useCallback(() => {
    if (!dyeLayerRef.current) {
      dyeLayerRef.current = createOffscreenCanvas(CANVAS_SIZE, CANVAS_SIZE);
    }
    const ctx = dyeLayerRef.current.getContext("2d")!;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  }, []);

  const renderFoldedView = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      drawClothBase(ctx, CANVAS_SIZE, CANVAS_SIZE, seed);
      drawFoldGuides(ctx, foldType, CANVAS_SIZE, CANVAS_SIZE, seed);

      if (dyeLayerRef.current) {
        ctx.save();
        applyFoldClip(ctx, foldType);
        ctx.drawImage(dyeLayerRef.current, 0, 0);
        ctx.restore();
      }
    },
    [foldType, seed],
  );

  const renderUnfolding = useCallback(
    (ctx: CanvasRenderingContext2D, t: number) => {
      const eased = easeOutCubic(t);
      drawClothBase(ctx, CANVAS_SIZE, CANVAS_SIZE, seed);

      if (dyeLayerRef.current) {
        ctx.save();
        renderUnfoldAnimation(ctx, foldType, eased, dyeLayerRef.current, seed);
        ctx.restore();
      }
    },
    [foldType, seed],
  );

  const renderFinal = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      drawClothBase(ctx, CANVAS_SIZE, CANVAS_SIZE, seed);
      if (dyeLayerRef.current) {
        ctx.drawImage(dyeLayerRef.current, 0, 0);
      }
      applyClothTextureOverlay(ctx, CANVAS_SIZE, CANVAS_SIZE, seed);
    },
    [seed],
  );

  const render = useCallback(() => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    if (phase === "unfolding") {
      renderUnfolding(ctx, unfoldProgress);
    } else if (phase === "done") {
      renderFinal(ctx);
    } else {
      renderFoldedView(ctx);
    }
  }, [phase, unfoldProgress, renderFoldedView, renderUnfolding, renderFinal]);

  useEffect(() => {
    initDyeLayer();
    const ctx = dyeLayerRef.current!.getContext("2d")!;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    for (const s of strokes) {
      const points = foldMap(s.x, s.y, foldType, {
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        seed,
      });
      for (const p of points) {
        drawSoftCircle(ctx, p.x, p.y, s.size, s.color, p.opacity);
      }
    }
    render();
  }, [strokes, foldType, seed, initDyeLayer, render]);

  useEffect(() => {
    if (phase !== "unfolding") return;

    const tempCanvas = createOffscreenCanvas(CANVAS_SIZE, CANVAS_SIZE);
    const tempCtx = tempCanvas.getContext("2d")!;
    tempCtx.drawImage(dyeLayerRef.current!, 0, 0);
    applyDyeEffects(tempCtx, CANVAS_SIZE, CANVAS_SIZE, seed);

    const start = performance.now();
    const duration = 2600;

    const tick = () => {
      const now = performance.now();
      const t = Math.min(1, (now - start) / duration);
      setUnfoldProgress(t);

      if (t >= 1) {
        dyeLayerRef.current = tempCanvas;
        const exportCanvas = createOffscreenCanvas(
          CANVAS_SIZE * 2,
          CANVAS_SIZE * 2,
        );
        const exCtx = exportCanvas.getContext("2d")!;
        exCtx.scale(2, 2);
        drawClothBase(exCtx, CANVAS_SIZE, CANVAS_SIZE, seed);
        exCtx.drawImage(tempCanvas, 0, 0);
        applyClothTextureOverlay(exCtx, CANVAS_SIZE, CANVAS_SIZE, seed);
        const url = exportCanvas.toDataURL("image/png");
        finishUnfold(url);
      } else {
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };
    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [phase, seed, setUnfoldProgress, finishUnfold]);

  useEffect(() => {
    render();
  }, [render]);

  const getCanvasPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = mainCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const strokeBetween = (
    a: { x: number; y: number },
    b: { x: number; y: number },
  ) => {
    const color = colors[activeColorIndex]?.hex || "#1e3a8a";
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(1, Math.floor(dist / 4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      addStroke({ x, y, color, size: brushSize });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase === "unfolding" || phase === "done") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const p = getCanvasPos(e);
    lastPointRef.current = p;
    const color = colors[activeColorIndex]?.hex || "#1e3a8a";
    addStroke({ x: p.x, y: p.y, color, size: brushSize });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const p = getCanvasPos(e);
    strokeBetween(lastPointRef.current, p);
    lastPointRef.current = p;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  };

  return {
    canvasRef: mainCanvasRef,
    canvasSize: CANVAS_SIZE,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}

function applyFoldClip(ctx: CanvasRenderingContext2D, type: FoldType) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.save();
  switch (type) {
    case "half":
      ctx.beginPath();
      ctx.rect(0, 0, w / 2, h);
      ctx.clip();
      break;
    case "fan": {
      ctx.beginPath();
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.max(w, h);
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, -Math.PI / 8, Math.PI / 8);
      ctx.closePath();
      ctx.clip();
      break;
    }
    case "crumple": {
      ctx.beginPath();
      const cx = w / 2;
      const cy = h / 2;
      ctx.moveTo(cx, cy);
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        const r = Math.min(w, h) * (0.28 + ((i * 37) % 10) / 30);
        ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      }
      ctx.closePath();
      ctx.clip();
      break;
    }
  }
  ctx.restore();
}

function renderUnfoldAnimation(
  ctx: CanvasRenderingContext2D,
  type: FoldType,
  t: number,
  dyeCanvas: HTMLCanvasElement,
  seed: number,
) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const rand = mulberry32(seed + 200);

  switch (type) {
    case "half": {
      const revealW = (w / 2) * t;
      ctx.drawImage(dyeCanvas, 0, 0, w / 2, h, 0, 0, w / 2, h);
      if (t > 0) {
        ctx.save();
        ctx.translate(w / 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(dyeCanvas, 0, 0, w / 2, h, 0, 0, w / 2, h);
        ctx.restore();

        const gradient = ctx.createLinearGradient(
          w / 2 + revealW - 40,
          0,
          w / 2 + revealW,
          0,
        );
        gradient.addColorStop(0, "rgba(255,255,255,0)");
        gradient.addColorStop(1, "rgba(140, 100, 60, 0.25)");
        ctx.fillStyle = gradient;
        ctx.fillRect(w / 2, 0, revealW, h);
      }
      break;
    }
    case "fan": {
      const cx = w / 2;
      const cy = h / 2;
      const totalSegments = 8;
      const revealed = Math.floor(t * totalSegments);
      const partial = t * totalSegments - revealed;

      for (let i = 0; i < totalSegments; i++) {
        let show = 0;
        if (i < revealed) show = 1;
        else if (i === revealed) show = partial;
        if (show <= 0) continue;

        ctx.save();
        const anglePerSeg = (Math.PI * 2) / totalSegments;
        const startAngle = -Math.PI / 8 + i * anglePerSeg;
        const endAngle = startAngle + anglePerSeg * show;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, Math.max(w, h), startAngle, endAngle);
        ctx.closePath();
        ctx.clip();

        const segmentAngle = startAngle + anglePerSeg / 2;
        const isMirrored = i % 2 === 1;
        ctx.translate(cx, cy);
        ctx.rotate(segmentAngle);
        if (isMirrored) ctx.scale(1, -1);
        ctx.rotate(Math.PI / 8);
        ctx.drawImage(dyeCanvas, -cx, -cy);
        ctx.restore();

        if (show < 1) {
          ctx.save();
          const r = Math.max(w, h);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, r, endAngle - 0.02, endAngle);
          ctx.strokeStyle = "rgba(120, 80, 40, 0.3)";
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.restore();
        }
      }
      break;
    }
    case "crumple": {
      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 1.3);
      ctx.drawImage(dyeCanvas, 0, 0);
      ctx.restore();

      const waveCount = 5;
      for (let i = 0; i < waveCount; i++) {
        const phase = (i / waveCount + t * 1.2) % 1;
        const radius = phase * Math.max(w, h) * 0.9;
        const alpha = Math.max(0, 1 - phase) * 0.35;
        ctx.beginPath();
        ctx.arc(
          w / 2 + (rand() - 0.5) * 40,
          h / 2 + (rand() - 0.5) * 40,
          radius,
          0,
          Math.PI * 2,
        );
        ctx.strokeStyle = `rgba(250, 246, 237, ${alpha})`;
        ctx.lineWidth = 30 + 50 * (1 - phase);
        ctx.stroke();
      }
      break;
    }
  }
}
