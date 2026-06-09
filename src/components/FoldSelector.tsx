import { useTieDyeStore } from "@/store/useTieDyeStore";
import type { FoldType } from "@/types";
import { Layers, Wind, Sparkles } from "lucide-react";

const FOLDS: {
  type: FoldType;
  name: string;
  description: string;
  Icon: typeof Layers;
}[] = [
  {
    type: "half",
    name: "对折",
    description: "左右对称的经典花纹",
    Icon: Layers,
  },
  {
    type: "fan",
    name: "扇形折",
    description: "放射状的太阳纹图案",
    Icon: Wind,
  },
  {
    type: "crumple",
    name: "抓皱",
    description: "自由奔放的不规则晕染",
    Icon: Sparkles,
  },
];

export function FoldSelector() {
  const { foldType, setFoldType, phase } = useTieDyeStore();
  const disabled = phase === "unfolding";

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-stone-700 font-semibold text-lg tracking-wide flex items-center gap-2">
        <span className="w-1 h-5 bg-indigo-700 rounded-full" />
        选择折叠方式
      </h3>
      <div className="grid grid-cols-3 gap-3">
        {FOLDS.map(({ type, name, description, Icon }) => {
          const active = foldType === type;
          return (
            <button
              key={type}
              onClick={() => !disabled && setFoldType(type)}
              disabled={disabled}
              className={`group relative rounded-2xl p-4 flex flex-col items-center gap-2 transition-all duration-300 border-2 ${
                active
                  ? "border-indigo-600 bg-gradient-to-b from-indigo-50 to-white shadow-lg shadow-indigo-200/60 scale-[1.02]"
                  : "border-stone-200 bg-white hover:border-stone-300 hover:shadow-md hover:bg-stone-50"
              } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
            >
              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
                  active
                    ? "bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-md"
                    : "bg-stone-100 text-stone-600 group-hover:bg-stone-200"
                }`}
              >
                <Icon size={26} strokeWidth={1.8} />
              </div>
              <div className="text-center">
                <div
                  className={`font-semibold ${active ? "text-indigo-800" : "text-stone-800"}`}
                >
                  {name}
                </div>
                <div className="text-xs text-stone-500 mt-0.5 leading-snug">
                  {description}
                </div>
              </div>
              {active && (
                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center shadow-sm">
                  <svg viewBox="0 0 20 20" fill="white" className="w-3.5 h-3.5">
                    <path
                      fillRule="evenodd"
                      d="M16.704 5.29a1 1 0 010 1.42l-8 8a1 1 0 01-1.42 0l-4-4a1 1 0 011.42-1.42L8 12.584l7.29-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
