import { useState } from 'react';
import { X, ArrowRight, ImageOff } from 'lucide-react';
import { TOUR_STAGES, TourStage } from '../data/hotspots';

interface ReferenceModalProps {
  open: boolean;
  activeStage: TourStage;
  onClose: () => void;
  onSelectStage: (stageId: string) => void;
}

export function ReferenceModal({
  open,
  activeStage,
  onClose,
  onSelectStage,
}: ReferenceModalProps) {
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  if (!open) return null;

  const markFailed = (url: string) => {
    setFailedUrls((prev) => ({ ...prev, [url]: true }));
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Sequência de imagens de referência"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-xl border border-white/12 bg-[#16171a] text-[#f5f3ef] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="font-display text-base font-semibold tracking-tight text-white truncate">
              Sequência Fotográfica de Referência
            </h2>
            <p className="text-xs text-[#a8a49c] mt-0.5 truncate">
              {activeStage.index}. {activeStage.title} · {activeStage.serviceFocus}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#202226] text-[#d6d2ca] hover:bg-[#2a2d33] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c99b]"
            aria-label="Fechar referência"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#101114]">
            {failedUrls[activeStage.referenceImage] ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#9a968e]">
                <ImageOff className="h-7 w-7" />
                <span className="text-sm font-medium">{activeStage.title}</span>
              </div>
            ) : (
              <img
                src={activeStage.referenceImage}
                alt={`Referência arquitetônica: ${activeStage.title}`}
                referrerPolicy="no-referrer"
                onError={() => markFailed(activeStage.referenceImage)}
                className="h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 py-3.5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="max-w-xl">
                  <div className="text-xs text-[#e6c99b] font-medium">
                    Etapa 0{activeStage.index} · {activeStage.serviceFocus}
                  </div>
                  <p className="text-sm text-[#f5f3ef] mt-0.5 leading-snug">
                    {activeStage.cameraNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#e6c99b] px-3.5 py-2 text-xs font-semibold text-[#16171a] hover:bg-[#f0d8b2] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explorar no 3D</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {TOUR_STAGES.map((stage) => {
              const isSelected = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onSelectStage(stage.id)}
                  className={`group text-left rounded-lg border overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c99b] ${
                    isSelected
                      ? 'border-[#e6c99b] bg-[#24262b]'
                      : 'border-white/10 bg-[#1c1d21] hover:border-white/30'
                  }`}
                >
                  <div className="aspect-video w-full overflow-hidden bg-[#101114]">
                    {failedUrls[stage.referenceImage] ? (
                      <div className="flex h-full w-full items-center justify-center text-xs text-[#888]">
                        0{stage.index}
                      </div>
                    ) : (
                      <img
                        src={stage.referenceImage}
                        alt={stage.title}
                        referrerPolicy="no-referrer"
                        onError={() => markFailed(stage.referenceImage)}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="px-2 py-1.5">
                    <div className="font-mono-tabular text-[11px] text-[#e6c99b]">
                      0{stage.index}
                    </div>
                    <div className="text-[11px] font-medium text-[#ece9e2] truncate">
                      {stage.shortLabel.replace(/^\d+\.\s*/, '')}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
