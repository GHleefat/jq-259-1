import { FoldSelector } from "@/components/FoldSelector";
import { ColorPalette } from "@/components/ColorPalette";
import { DyeCanvas } from "@/components/DyeCanvas";
import { UnfoldButton } from "@/components/UnfoldButton";
import { ExportPanel } from "@/components/ExportPanel";
import { useTieDyeStore } from "@/store/useTieDyeStore";
import { Scissors } from "lucide-react";

export default function Home() {
  const { phase } = useTieDyeStore();

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background: `
            radial-gradient(ellipse at 20% 10%, #e9dcc0 0%, transparent 50%),
            radial-gradient(ellipse at 80% 90%, #d4e5e7 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, #f5efe0 0%, #eadfc5 100%)
          `,
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur-sm border border-stone-200 shadow-sm mb-3">
            <Scissors size={16} className="text-indigo-700" />
            <span className="text-xs font-semibold text-stone-600 tracking-wide">
              市集互动装置 · 亲手体验扎染乐趣
            </span>
          </div>
          <h1
            className="text-4xl lg:text-5xl font-bold text-stone-800 tracking-tight"
            style={{
              fontFamily: '"Noto Serif SC", "Songti SC", Georgia, serif',
            }}
          >
            手作 · 扎染工坊
          </h1>
          <p className="mt-2 text-stone-500 text-base lg:text-lg">
            折叠、点染、展开 —— 创作属于你的独一无二花纹
          </p>
        </header>

        <div className="grid lg:grid-cols-[380px_1fr] gap-6 lg:gap-8 items-start">
          <div className="space-y-5 order-2 lg:order-1">
            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-white/60">
              <FoldSelector />
            </div>

            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-white/60">
              <ColorPalette />
            </div>

            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-white/60">
              <UnfoldButton />
            </div>

            {phase === "done" && (
              <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-white/60">
                <ExportPanel />
              </div>
            )}
          </div>

          <div className="order-1 lg:order-2 lg:sticky lg:top-8">
            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 shadow-xl border border-white/60">
              <DyeCanvas />
            </div>

            <div className="mt-4 bg-white/50 backdrop-blur-sm rounded-2xl p-4 border border-stone-200/60">
              <div className="text-sm text-stone-600 font-semibold mb-2 flex items-center gap-1.5">
                <span>💡</span> 小贴士
              </div>
              <ul className="text-xs text-stone-500 space-y-1 leading-relaxed">
                <li>· 在折叠布料的边缘点画，展开后会呈现对称花纹</li>
                <li>· 靠近中心的点画，花纹会更集中在布料中心</li>
                <li>· 用不同颜色叠加点染，会出现自然的色彩融合</li>
                <li>· 每次展开的花纹都略有不同，这就是手作的温度</li>
              </ul>
            </div>
          </div>
        </div>

        <footer className="text-center mt-10 text-xs text-stone-400">
          🌿 愿每一块布都承载独一无二的故事
        </footer>
      </div>
    </div>
  );
}
