import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LightingMode, TOUR_STAGES } from './data/hotspots';
import {
  HouseWalkthroughEngine,
  ProjectedHotspot,
} from './scene/HouseWalkthroughEngine';
import { BottomDock } from './components/BottomDock';
import { ReferenceModal } from './components/ReferenceModal';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HouseWalkthroughEngine | null>(null);
  const hotspotElRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [activeStageId, setActiveStageId] = useState<string>(TOUR_STAGES[0].id);
  const [autoTour, setAutoTour] = useState<boolean>(false);
  const [lightingMode, setLightingMode] = useState<LightingMode>('daylight');
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [cadEdges, setCadEdges] = useState<boolean>(false);
  const [framingReveal, setFramingReveal] = useState<number>(0);
  const [brightnessLevel, setBrightnessLevel] = useState<number>(1.0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [referenceOpen, setReferenceOpen] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const activeStage = useMemo(
    () => TOUR_STAGES.find((s) => s.id === activeStageId) ?? TOUR_STAGES[0],
    [activeStageId],
  );

  // Sync projected 3D hotspot coordinates directly to DOM refs (zero React re-renders per frame)
  const handleHotspotsProject = useCallback((projected: ProjectedHotspot[]) => {
    for (const item of projected) {
      const el = hotspotElRefs.current[item.id];
      if (!el) continue;
      if (!item.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    }
  }, []);

  // Mount Three.js engine once inside stable ref container
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const engine = new HouseWalkthroughEngine(container, {
      onStageChange: (stageId) => setActiveStageId(stageId),
      onHotspotsProject: handleHotspotsProject,
      onAutoTourChange: (active) => setAutoTour(active),
      onContextLost: (lost) => setContextLost(lost),
    });

    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [handleHotspotsProject]);

  const handleSelectStage = useCallback((stageId: string) => {
    engineRef.current?.goToStage(stageId);
  }, []);

  const handlePrevStage = useCallback(() => {
    const idx = TOUR_STAGES.findIndex((s) => s.id === activeStageId);
    const prev = TOUR_STAGES[(idx - 1 + TOUR_STAGES.length) % TOUR_STAGES.length];
    engineRef.current?.goToStage(prev.id);
  }, [activeStageId]);

  const handleNextStage = useCallback(() => {
    const idx = TOUR_STAGES.findIndex((s) => s.id === activeStageId);
    const next = TOUR_STAGES[(idx + 1) % TOUR_STAGES.length];
    engineRef.current?.goToStage(next.id);
  }, [activeStageId]);

  const handleToggleAutoTour = useCallback(() => {
    setAutoTour((prev) => {
      const next = !prev;
      engineRef.current?.setAutoTour(next);
      return next;
    });
  }, []);

  const handleLightingChange = useCallback((mode: LightingMode) => {
    setLightingMode(mode);
    engineRef.current?.setLightingMode(mode);
  }, []);

  const handleToggleCadEdges = useCallback(() => {
    setCadEdges((prev) => {
      const next = !prev;
      engineRef.current?.setCadEdges(next);
      return next;
    });
  }, []);

  const handleFramingRevealChange = useCallback((value: number) => {
    setFramingReveal(value);
    engineRef.current?.setFramingReveal(value);
  }, []);

  const handleBrightnessChange = useCallback((value: number) => {
    setBrightnessLevel(value);
    engineRef.current?.setBrightnessLevel(value);
  }, []);

  const handleResetView = useCallback(() => {
    engineRef.current?.resetCurrentView();
  }, []);

  // Keyboard shortcuts: 1-6 stages, Space auto-tour, arrows prev/next, H cinema mode, R reference photos
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        const stage = TOUR_STAGES[idx];
        if (stage) engineRef.current?.goToStage(stage.id);
      } else if (e.code === 'Space') {
        e.preventDefault();
        handleToggleAutoTour();
      } else if (e.key === 'ArrowRight') {
        handleNextStage();
      } else if (e.key === 'ArrowLeft') {
        handlePrevStage();
      } else if (e.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key.toLowerCase() === 'r') {
        setReferenceOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'e') {
        handleToggleCadEdges();
      } else if (e.key === 'Escape') {
        setReferenceOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextStage, handlePrevStage, handleToggleAutoTour, handleToggleCadEdges]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#111214]">
      {/* Isolated Full-Bleed WebGL Viewport Container */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Cenário 3D interativo da renovação residencial"
      />

      {/* Graceful WebGL Context Loss Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#141518]/95 p-6 text-center">
          <img
            src={activeStage.referenceImage}
            alt={activeStage.title}
            referrerPolicy="no-referrer"
            className="mb-4 max-h-72 rounded-lg border border-white/15 object-cover"
          />
          <h2 className="font-display text-lg font-semibold text-white">
            Renderização 3D pausada temporariamente
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#b8b3aa]">
            O contexto gráfico WebGL foi interrompido. Recarregue a página ou clique em
            restaurar para retomar o tour 3D.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Architectural Header (Clean unboxed metadata, zero clutter) */}
      <header className="pointer-events-none fixed left-4 top-4 z-20 max-w-md rounded-xl border border-white/12 bg-[#141518]/92 px-4 py-3 shadow-lg">
        <div className="flex items-baseline gap-2.5">
          <h1 className="font-display text-sm font-semibold tracking-tight text-white whitespace-nowrap">
            Renovação Residencial 3D
          </h1>
          <span className="text-xs text-[#8f8b83]" aria-hidden="true">
            ·
          </span>
          <span className="font-mono-tabular text-xs text-[#e6c99b] whitespace-nowrap">
            0{activeStage.index} / 0{TOUR_STAGES.length}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-[#d6d2ca]">
          <span className="font-medium text-white">{activeStage.title}</span>
          <span className="text-[#78746d]" aria-hidden="true">
            ·
          </span>
          <span className="text-[#b8b3aa]">{activeStage.serviceFocus}</span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#a8a49c] line-clamp-2">
          {activeStage.cameraNote}
        </p>
      </header>

      {/* Projected 3D Interactive Architectural Hotspots (Static, clean, zero pulsing dots) */}
      {showHotspots && (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {TOUR_STAGES.map((stage) => {
            const isActive = stage.id === activeStage.id;
            return (
              <button
                key={stage.id}
                ref={(el) => {
                  hotspotElRefs.current[stage.id] = el;
                }}
                type="button"
                onClick={() => handleSelectStage(stage.id)}
                style={{ opacity: 0, left: 0, top: 0 }}
                className="group fixed flex items-center gap-2 rounded-full border border-white/25 bg-[#141518]/92 pr-3 pl-1 py-1 text-left shadow-lg transition-colors hover:border-[#e6c99b] hover:bg-[#1e2025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c99b]"
                aria-label={`Ir para ${stage.title}`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full font-mono-tabular text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#e6c99b] text-[#141518]'
                      : 'bg-[#2a2d33] text-[#f5f3ef] group-hover:bg-[#e6c99b] group-hover:text-[#141518]'
                  }`}
                >
                  {stage.index}
                </span>
                <span className="text-xs font-medium text-[#f2efe9] whitespace-nowrap">
                  {stage.shortLabel.replace(/^\d+\.\s*/, '')}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      <BottomDock
        activeStage={activeStage}
        autoTour={autoTour}
        lightingMode={lightingMode}
        showHotspots={showHotspots}
        cadEdges={cadEdges}
        framingReveal={framingReveal}
        brightnessLevel={brightnessLevel}
        dockCollapsed={dockCollapsed}
        onSelectStage={handleSelectStage}
        onPrevStage={handlePrevStage}
        onNextStage={handleNextStage}
        onToggleAutoTour={handleToggleAutoTour}
        onLightingChange={handleLightingChange}
        onToggleHotspots={() => setShowHotspots((prev) => !prev)}
        onToggleCadEdges={handleToggleCadEdges}
        onFramingRevealChange={handleFramingRevealChange}
        onBrightnessChange={handleBrightnessChange}
        onOpenReference={() => setReferenceOpen(true)}
        onResetView={handleResetView}
        onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
      />

      {/* Reference Photo Sequence Modal */}
      <ReferenceModal
        open={referenceOpen}
        activeStage={activeStage}
        onClose={() => setReferenceOpen(false)}
        onSelectStage={(stageId) => {
          handleSelectStage(stageId);
        }}
      />
    </main>
  );
}
