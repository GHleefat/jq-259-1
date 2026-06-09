import { useTieDyeStore } from "@/store/useTieDyeStore";
import { Flower2, Loader2 } from "lucide-react";

export function UnfoldButton() {
  const { phase, startUnfold, unfoldProgress, strokes } = useTieDyeStore();
  const canUnfold =
    (phase === "folding" || phase === "dyeing") && strokes.length > 0;
  const unfolding = phase === "unfolding";

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={() => canUnfold && startUnfold()}
        disabled={!canUnfold && !unfolding}
        className={`relative group px-12 py-4 rounded-full text-lg font-bold tracking-wide transition-all duration-300 overflow-hidden ${
          canUnfold
            ? "bg-gradient-to-r from-indigo-700 via-indigo-600 to-sky-600 text-white shadow-xl shadow-indigo-500/40 hover:shadow-indigo-500/60 hover:scale-105 active:scale-[0.98] cursor-pointer"
            : unfolding
              ? "bg-gradient-to-r from-stone-700 via-stone-600 to-stone-700 text-white shadow-lg"
              : "bg-stone-200 text-stone-400 cursor-not-allowed"
        }`}
      >
        <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        <span className="relative flex items-center gap-3">
          {unfolding ? (
            <>
              <Loader2 size={22} className="animate-spin" />
              展开中... {Math.round(unfoldProgress * 100)}%
            </>
          ) : (
            <>
              <Flower2 size={22} strokeWidth={2.2} />
              展开作品
            </>
          )}
        </span>
      </button>
      {unfolding && (
        <div className="w-64 h-1.5 bg-stone-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-sky-500 rounded-full transition-all duration-150"
            style={{ width: `${unfoldProgress * 100}%` }}
          />
        </div>
      )}
      {!canUnfold && !unfolding && phase !== "done" && (
        <div className="text-sm text-stone-400">先在布料上点画几下再展开哦</div>
      )}
    </div>
  );
}
