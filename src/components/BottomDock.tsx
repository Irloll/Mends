import {
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Images,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Sunset,
} from 'lucide-react';
import { LightingMode, TOUR_STAGES, TourStage } from '../data/hotspots';

interface BottomDockProps {
  activeStage: TourStage;
  autoTour: boolean;
  lightingMode: LightingMode;
  showHotspots: boolean;
  cadEdges: boolean;
  framingReveal: number;
  brightnessLevel: number;
  dockCollapsed: boolean;
  onSelectStage: (stageId: string) => void;
  onPrevStage: () => void;
  onNextStage: () => void;
  onToggleAutoTour: () => void;
  onLightingChange: (mode: LightingMode) => void;
  onToggleHotspots: () => void;
  onToggleCadEdges: () => void;
  onFramingRevealChange: (value: number) => void;
  onBrightnessChange: (value: number) => void;
  onOpenReference: () => void;
  onResetView: () => void;
  onToggleCollapse: () => void;
}

export function BottomDock({
  activeStage,
  autoTour,
  lightingMode,
  showHotspots,
  cadEdges,
  framingReveal,
  brightnessLevel,
  dockCollapsed,
  onSelectStage,
  onPrevStage,
  onNextStage,
  onToggleAutoTour,
  onLightingChange,
  onToggleHotspots,
  onToggleCadEdges,
  onFramingRevealChange,
  onBrightnessChange,
  onOpenReference,
  onResetView,
  onToggleCollapse,
}: BottomDockProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center px-3 pb-4">
      {/* Collapsible Drawer Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#16171a]/94 px-3 py-1 text-xs font-medium text-[#d8d4cc] hover:bg-[#222429] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c99b] whitespace-nowrap shrink-0"
        title="Atalho: H"
      >
        {dockCollapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Mostrar Controles</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            <span>Ocultar Controles</span>
          </>
        )}
      </button>

      {/* Unified Collapsible Bottom Control Dock (Solid/RGBA — no backdrop-filter over WebGL) */}
      <div
        className={`pointer-events-auto w-full max-w-[1040px] rounded-xl border border-white/12 bg-[#141518]/94 shadow-2xl transition-all duration-300 ease-out ${
          dockCollapsed
            ? 'translate-y-[120%] opacity-0 pointer-events-none h-0 overflow-hidden border-transparent'
            : 'translate-y-0 opacity-100'
        }`}
      >
        {/* Row 1: Stage Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/10 px-3 py-2.5">
          <div className="flex items-center gap-1 shrink-0 mr-1">
            <button
              type="button"
              onClick={onPrevStage}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#1e2024] text-[#dad6ce] hover:bg-[#2a2d33] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c99b]"
              aria-label="Etapa anterior"
              title="Etapa anterior (←)"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onToggleAutoTour}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c99b] ${
                autoTour
                  ? 'bg-[#e6c99b] text-[#141518] hover:bg-[#f0d8b2]'
                  : 'border border-white/14 bg-[#222429] text-[#f5f3ef] hover:bg-[#2c2f36]'
              }`}
              title="Reproduzir ou pausar tour guiado (Espaço)"
            >
              {autoTour ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pausar Tour</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Tour Guiado</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNextStage}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#1e2024] text-[#dad6ce] hover:bg-[#2a2d33] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c99b]"
              aria-label="Próxima etapa"
              title="Próxima etapa (→)"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="h-5 w-px bg-white/10 shrink-0" aria-hidden="true" />

          <div className="flex items-center gap-1 flex-1 min-w-0">
            {TOUR_STAGES.map((stage) => {
              const isActive = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onSelectStage(stage.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c99b] ${
                    isActive
                      ? 'bg-[#f5f3ef] text-[#141518] font-semibold'
                      : 'text-[#c2beb6] hover:bg-white/8 hover:text-white'
                  }`}
                >
                  {stage.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2: Sliders (Framing Cutaway + Brightness) + ArchViz Lighting & CAD Controls */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-4">
            {/* Interactive Light / Brightness Leveler */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="brightness-slider"
                className="text-xs text-[#b8b3aa] whitespace-nowrap shrink-0"
              >
                Brilho
              </label>
              <input
                id="brightness-slider"
                type="range"
                min={35}
                max={165}
                value={Math.round(brightnessLevel * 100)}
                onChange={(e) => onBrightnessChange(Number(e.target.value) / 100)}
                className="arch-slider w-20 sm:w-24"
                aria-label="Nível de brilho da iluminação do cenário"
              />
              <span className="font-mono-tabular text-[11px] text-[#e6c99b] w-9 text-right shrink-0">
                {Math.round(brightnessLevel * 100)}%
              </span>
            </div>

            <div className="hidden sm:block h-4 w-px bg-white/10 shrink-0" aria-hidden="true" />

            {/* Interactive General Framing Drywall Cutaway Control */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="framing-slider"
                className="text-xs text-[#b8b3aa] whitespace-nowrap shrink-0"
              >
                Parede
              </label>
              <input
                id="framing-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(framingReveal * 100)}
                onChange={(e) => onFramingRevealChange(Number(e.target.value) / 100)}
                className="arch-slider w-18 sm:w-20"
                aria-label="Fechamento de drywall na parede em corte"
              />
              <span className="font-mono-tabular text-[11px] text-[#e6c99b] w-8 text-right shrink-0">
                {Math.round(framingReveal * 100)}%
              </span>
            </div>
          </div>

          {/* Right Utility Actions */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Daylight / Sunset / Night ArchViz Lighting Presets */}
            <div className="flex items-center rounded-lg border border-white/10 bg-[#1c1e22] p-0.5">
              <button
                type="button"
                onClick={() => onLightingChange('daylight')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  lightingMode === 'daylight'
                    ? 'bg-[#30333a] text-white'
                    : 'text-[#a8a49c] hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Dia</span>
              </button>
              <button
                type="button"
                onClick={() => onLightingChange('sunset')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  lightingMode === 'sunset'
                    ? 'bg-[#30333a] text-[#e6c99b]'
                    : 'text-[#a8a49c] hover:text-white'
                }`}
              >
                <Sunset className="h-3.5 w-3.5" />
                <span>Tarde</span>
              </button>
              <button
                type="button"
                onClick={() => onLightingChange('night')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  lightingMode === 'night'
                    ? 'bg-[#30333a] text-[#e6c99b]'
                    : 'text-[#a8a49c] hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Noite</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleCadEdges}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                cadEdges
                  ? 'border-[#e6c99b]/60 bg-[#2d2820] text-[#f2dfc0]'
                  : 'border-white/10 bg-[#1c1e22] text-[#d8d4cc] hover:bg-[#272a30] hover:text-white'
              }`}
              title="Exibir arestas técnicas estilo AutoCAD (E)"
            >
              <Box className="h-3.5 w-3.5" />
              <span>Linhas CAD</span>
            </button>

            <button
              type="button"
              onClick={onToggleHotspots}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1c1e22] px-2.5 py-1.5 text-xs font-medium text-[#d8d4cc] hover:bg-[#272a30] hover:text-white transition-colors whitespace-nowrap shrink-0"
              title="Exibir ou ocultar marcadores 3D"
            >
              {showHotspots ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
              <span>Hotspots</span>
            </button>

            <button
              type="button"
              onClick={onResetView}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#1c1e22] px-2 py-1.5 text-xs font-medium text-[#d8d4cc] hover:bg-[#272a30] hover:text-white transition-colors whitespace-nowrap shrink-0"
              title="Reenquadrar câmera da etapa atual"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Enquadrar</span>
            </button>

            <button
              type="button"
              onClick={onOpenReference}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6c99b]/40 bg-[#25221d] px-2.5 py-1.5 text-xs font-medium text-[#f2dfc0] hover:bg-[#322d25] transition-colors whitespace-nowrap shrink-0"
              title="Comparar com a sequência de fotos original (R)"
            >
              <Images className="h-3.5 w-3.5" />
              <span>Fotos</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
