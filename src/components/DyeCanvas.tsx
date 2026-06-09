import { useTieDyeEngine } from "@/hooks/useTieDyeEngine";
import { useTieDyeStore } from "@/store/useTieDyeStore";
import { Undo2, Trash2, Paintbrush } from "lucide-react";

export function DyeCanvas() {
  const {
    canvasRef,
    canvasSize,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useTieDyeEngine();
  const {
    phase,
    undoStroke,
    clearStrokes,
    strokes,
    brushSize,
    setBrushSize,
    colors,
    activeColorIndex,
  } = useTieDyeStore();
  const canEdit = phase === "folding" || phase === "dyeing";
  const currentColor = colors[activeColorIndex];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-stone-700 font-semibold text-lg tracking-wide flex items-center gap-2">
          <span className="w-1 h-5 bg-amber-600 rounded-full" />
          浸染画布
          <span className="text-sm font-normal text-stone-400 ml-2">
            {phase === "unfolding"
              ? "正在展开..."
              : phase === "done"
                ? "作品完成"
                : strokes.length === 0
                  ? "在布料上点画浸染"
                  : `已点染 ${strokes.length} 处`}
          </span>
        </h3>
        <div className="flex items-center gap-2">
          {canEdit && (
            <>
              <div className="flex items-center gap-2 bg-stone-50 rounded-full px-3 py-1.5 border border-stone-200">
                <Paintbrush size={15} className="text-stone-500" />
                <input
                  type="range"
                  min={10}
                  max={60}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-24 accent-amber-600"
                />
                <span className="text-xs text-stone-600 w-6 text-center">
                  {brushSize}
                </span>
              </div>
              <button
                onClick={undoStroke}
                disabled={strokes.length === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm bg-stone-100 hover:bg-stone-200 text-stone-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <Undo2 size={15} />
                撤销
              </button>
              <button
                onClick={clearStrokes}
                disabled={strokes.length === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <Trash2 size={15} />
                清空
              </button>
            </>
          )}
        </div>
      </div>

      <div className="relative mx-auto">
        <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 shadow-2xl" />
        <div className="absolute -inset-2 rounded-[24px] bg-gradient-to-br from-amber-800 via-amber-700 to-amber-900 shadow-inner" />
        <div className="absolute -inset-1.5 rounded-[20px] border border-amber-950/40" />
        <div className="relative rounded-[18px] bg-gradient-to-br from-amber-700 via-amber-600 to-amber-800 p-1.5 shadow-inner">
          <div className="rounded-[14px] overflow-hidden bg-stone-100">
            <canvas
              ref={canvasRef}
              width={canvasSize}
              height={canvasSize}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className={`w-full aspect-square touch-none block ${
                canEdit ? "cursor-crosshair" : "cursor-default"
              }`}
              style={{
                cursor: canEdit
                  ? `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'><circle cx='14' cy='14' r='${brushSize / 4}' fill='none' stroke='${encodeURIComponent(currentColor?.hex || "#000")}' stroke-width='2' opacity='0.85'/><circle cx='14' cy='14' r='1.5' fill='${encodeURIComponent(currentColor?.hex || "#000")}'/></svg>") 14 14, crosshair`
                  : "default",
              }}
            />
          </div>
        </div>

        {canEdit && strokes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl px-5 py-3 shadow-lg border border-stone-200 text-stone-600 text-sm animate-pulse">
              👆 用手指或鼠标在布料上点画，模拟浸染
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
