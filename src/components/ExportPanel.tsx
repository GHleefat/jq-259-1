import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useTieDyeStore } from "@/store/useTieDyeStore";
import { Download, QrCode, RotateCcw, X, Share2 } from "lucide-react";

export function ExportPanel() {
  const { phase, resultImageUrl, reset } = useTieDyeStore();
  const [showQR, setShowQR] = useState(false);
  const done = phase === "done";

  const handleDownload = () => {
    if (!resultImageUrl) return;
    const a = document.createElement("a");
    a.href = resultImageUrl;
    a.download = `我的扎染作品-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!done) return null;

  return (
    <div className="flex flex-col gap-4 animate-[fadeIn_0.5s_ease-out]">
      <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 rounded-2xl p-4 border border-emerald-200/60 shadow-sm">
        <div className="text-center mb-3">
          <div className="text-2xl mb-1">🎨</div>
          <div className="text-lg font-bold text-stone-800">作品完成！</div>
          <div className="text-sm text-stone-500 mt-1">
            独一无二的扎染花纹已生成
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-105 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Download size={18} />
            保存图片
          </button>

          <button
            onClick={() => setShowQR(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-semibold shadow-lg shadow-sky-500/30 hover:shadow-sky-500/50 hover:scale-105 active:scale-[0.98] transition-all cursor-pointer"
          >
            <QrCode size={18} />
            扫码带走
          </button>

          <button
            onClick={reset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border-2 border-stone-300 text-stone-700 font-semibold hover:border-stone-400 hover:bg-stone-50 hover:scale-105 active:scale-[0.98] transition-all cursor-pointer"
          >
            <RotateCcw size={18} />
            再来一次
          </button>
        </div>
      </div>

      {showQR && resultImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowQR(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 shadow-2xl max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-stone-800 font-bold">
                <Share2 size={20} />
                扫码带走作品
              </div>
              <button
                onClick={() => setShowQR(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
              {resultImageUrl && (
                <div className="rounded-2xl overflow-hidden shadow-inner border border-stone-200">
                  <img
                    src={resultImageUrl}
                    alt="扎染作品"
                    className="w-44 h-44 object-cover"
                  />
                </div>
              )}

              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <QRCodeSVG
                  value={resultImageUrl}
                  size={150}
                  level="M"
                  includeMargin={false}
                  fgColor="#1e3a8a"
                />
              </div>

              <div className="text-center">
                <div className="text-sm text-stone-700 font-medium">
                  用手机扫一扫
                </div>
                <div className="text-xs text-stone-400 mt-0.5">
                  即可保存作品图片到手机
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
