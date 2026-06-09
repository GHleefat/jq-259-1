import { useState, useRef } from "react";
import { useTieDyeStore, PRESET_COLORS } from "@/store/useTieDyeStore";
import type { DyeColor } from "@/types";
import { Palette, Plus, Check } from "lucide-react";

export function ColorPalette() {
  const {
    colors,
    activeColorIndex,
    setActiveColor,
    setColorCount,
    replaceColor,
    phase,
  } = useTieDyeStore();
  const [showPickerFor, setShowPickerFor] = useState<number | null>(null);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const disabled = phase === "unfolding";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-stone-700 font-semibold text-lg tracking-wide flex items-center gap-2">
          <span className="w-1 h-5 bg-rose-600 rounded-full" />
          选择染料颜色
        </h3>
        <div className="flex items-center bg-stone-100 rounded-full p-0.5">
          {[2, 3].map((n) => (
            <button
              key={n}
              onClick={() => !disabled && setColorCount(n as 2 | 3)}
              disabled={disabled}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                colors.length === n
                  ? "bg-white text-stone-800 shadow-sm"
                  : "text-stone-500 hover:text-stone-700"
              } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
            >
              {n}色
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex gap-3">
          {colors.map((color, idx) => {
            const active = idx === activeColorIndex;
            return (
              <button
                key={color.id + idx}
                onClick={() => !disabled && setActiveColor(idx)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (!disabled)
                    setShowPickerFor(idx === showPickerFor ? null : idx);
                }}
                disabled={disabled}
                className={`relative flex flex-col items-center gap-1.5 transition-all ${
                  disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                <div
                  className={`rounded-full transition-all shadow-sm ${
                    active
                      ? "w-14 h-14 ring-4 ring-offset-2 ring-stone-400/60 scale-105"
                      : "w-11 h-11 hover:scale-110"
                  }`}
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${lighten(color.hex, 25)}, ${color.hex} 70%)`,
                    boxShadow: `0 4px 12px ${color.hex}55, inset 0 -3px 6px rgba(0,0,0,0.2)`,
                  }}
                />
                {active && (
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-emerald-600 rounded-full flex items-center justify-center shadow-sm">
                    <Check size={12} className="text-white" strokeWidth={3} />
                  </div>
                )}
                <div
                  className={`text-xs font-medium ${
                    active ? "text-stone-800" : "text-stone-500"
                  }`}
                >
                  {color.name}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-sm text-stone-500 bg-stone-50 rounded-xl px-3 py-2 border border-stone-200">
          <Palette size={16} />
          <span>点击选中 · 长按更换</span>
        </div>
      </div>

      {showPickerFor !== null && (
        <div
          ref={pickerRef}
          className="mt-2 p-3 bg-white rounded-2xl border border-stone-200 shadow-xl"
        >
          <div className="text-sm text-stone-600 mb-2 flex items-center gap-1.5">
            <Plus size={14} /> 为第 {showPickerFor + 1} 种染料选择颜色
          </div>
          <div className="grid grid-cols-8 gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  replaceColor(showPickerFor!, c as DyeColor);
                  setShowPickerFor(null);
                }}
                className="w-9 h-9 rounded-full border-2 border-white shadow-md hover:scale-110 transition-transform"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${lighten(c.hex, 20)}, ${c.hex})`,
                }}
                title={c.name}
              />
            ))}
          </div>
          <button
            onClick={() => setShowPickerFor(null)}
            className="mt-3 text-sm text-stone-500 hover:text-stone-700"
          >
            取消
          </button>
        </div>
      )}
    </div>
  );
}

function lighten(hex: string, amt: number) {
  const { r, g, b } = hexToRgb(hex);
  const f = (v: number) =>
    Math.min(255, Math.round(v + (255 - v) * (amt / 100)));
  return `rgb(${f(r)}, ${f(g)}, ${f(b)})`;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h,
    16,
  );
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
