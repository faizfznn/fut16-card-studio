import { useEffect, useRef, useState } from 'react';
import { PITCH_THEMES } from '../data/formations';
import {
  BANNER_BASE_HEIGHT,
  BANNER_BASE_WIDTH,
  PITCH_INTERACTION_BOUNDS,
  findSlotAtBasePoint,
  renderLineupBanner,
  type LineupRenderMetrics,
} from '../engine/lineupRenderer';
import type {
  LibraryCardItem,
  LineupState,
  PitchThemeId,
} from '../schemas/lineupSchema';

interface LineupCanvasStageProps {
  state: LineupState;
  libraryCards: readonly LibraryCardItem[];
  selectedSlotId: string | null;
  metrics: LineupRenderMetrics;
  onSelectSlot: (slotId: string) => void;
  onMoveSlot: (slotId: string, x: number, y: number) => void;
  onDropCardOnSlot: (slotId: string, cardId: string) => void;
  onChangePitchTheme: (theme: PitchThemeId) => void;
  onMetricsChange: (metrics: LineupRenderMetrics) => void;
}

const PREVIEW_CANVAS_WIDTH = 900;
const PREVIEW_CANVAS_HEIGHT = 2400;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function LineupCanvasStage({
  state,
  libraryCards,
  selectedSlotId,
  metrics,
  onSelectSlot,
  onMoveSlot,
  onDropCardOnSlot,
  onChangePitchTheme,
  onMetricsChange,
}: LineupCanvasStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [previewZoom, setPreviewZoom] = useState(38);
  const [showPrintGuides, setShowPrintGuides] = useState(true);
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [draggingSlotId, setDraggingSlotId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function draw() {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      try {
        const nextMetrics = await renderLineupBanner(canvas, state, libraryCards, {
          targetWidth: PREVIEW_CANVAS_WIDTH,
          targetHeight: PREVIEW_CANVAS_HEIGHT,
          selectedSlotId,
          hoveredSlotId,
          showPrintGuides,
          isExport: false,
        });
        if (!cancelled) {
          setRenderError(null);
          onMetricsChange(nextMetrics);
        }
      } catch (err) {
        if (!cancelled) {
          const msg =
            err instanceof Error ? err.message : 'Unable to render X-Banner preview.';
          setRenderError(msg);
        }
      }
    }

    void draw();
    return () => {
      cancelled = true;
    };
  }, [
    state,
    libraryCards,
    selectedSlotId,
    hoveredSlotId,
    showPrintGuides,
    onMetricsChange,
  ]);

  function clientToBaseCoords(clientX: number, clientY: number): { x: number; y: number } | null {
    const canvas = canvasRef.current;
    if (!canvas) {
      return null;
    }
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return null;
    }
    return {
      x: ((clientX - rect.left) / rect.width) * BANNER_BASE_WIDTH,
      y: ((clientY - rect.top) / rect.height) * BANNER_BASE_HEIGHT,
    };
  }

  function baseCoordsToNormalizedPitch(baseX: number, baseY: number): { x: number; y: number } {
    const areaW = PITCH_INTERACTION_BOUNDS.right - PITCH_INTERACTION_BOUNDS.left;
    const areaH = PITCH_INTERACTION_BOUNDS.bottom - PITCH_INTERACTION_BOUNDS.top;
    return {
      x: Number(clamp((baseX - PITCH_INTERACTION_BOUNDS.left) / areaW, 0.08, 0.92).toFixed(3)),
      y: Number(clamp((baseY - PITCH_INTERACTION_BOUNDS.top) / areaH, 0.06, 0.94).toFixed(3)),
    };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    const pt = clientToBaseCoords(event.clientX, event.clientY);
    if (!pt) {
      return;
    }
    const hitSlot = findSlotAtBasePoint(state, pt.x, pt.y);
    if (!hitSlot) {
      return;
    }
    onSelectSlot(hitSlot.id);
    if (state.freeMoveEnabled) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setDraggingSlotId(hitSlot.id);
    }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const pt = clientToBaseCoords(event.clientX, event.clientY);
    if (!pt) {
      return;
    }
    if (draggingSlotId && state.freeMoveEnabled) {
      const normalized = baseCoordsToNormalizedPitch(pt.x, pt.y);
      onMoveSlot(draggingSlotId, normalized.x, normalized.y);
      return;
    }
    const hitSlot = findSlotAtBasePoint(state, pt.x, pt.y);
    setHoveredSlotId(hitSlot ? hitSlot.id : null);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLCanvasElement>) {
    if (draggingSlotId) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      setDraggingSlotId(null);
    }
  }

  function handleDragOver(event: React.DragEvent<HTMLCanvasElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    const pt = clientToBaseCoords(event.clientX, event.clientY);
    if (!pt) {
      return;
    }
    const hitSlot = findSlotAtBasePoint(state, pt.x, pt.y);
    setHoveredSlotId(hitSlot ? hitSlot.id : null);
  }

  function handleDrop(event: React.DragEvent<HTMLCanvasElement>) {
    event.preventDefault();
    const cardId = event.dataTransfer.getData('text/x-fut16-card-id');
    const pt = clientToBaseCoords(event.clientX, event.clientY);
    setHoveredSlotId(null);
    if (!cardId || !pt) {
      return;
    }
    const hitSlot = findSlotAtBasePoint(state, pt.x, pt.y);
    if (hitSlot) {
      onDropCardOnSlot(hitSlot.id, cardId);
      onSelectSlot(hitSlot.id);
    }
  }

  const displayWidthPx = Math.round(600 * (previewZoom / 100));

  return (
    <section
      aria-label="Live 60 by 160 cm X-Banner preview"
      className="flex flex-col rounded-xl border border-[#242d3b] bg-[#131922] lg:sticky lg:top-[76px]"
    >
      {/* Top Stage Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242d3b] px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-[#f8fafc]">
            X-Banner Live Preview
          </h2>
          <span className="rounded-md border border-[#242d3b] bg-[#0b0f14] px-2 py-0.5 text-[11px] font-medium text-[#eab308] tabular-nums">
            60 × 160 cm · 3:8
          </span>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#94a3b8] hover:text-[#f8fafc]">
          <input
            type="checkbox"
            checked={showPrintGuides}
            onChange={(event) => setShowPrintGuides(event.target.checked)}
            className="h-3.5 w-3.5 rounded border-[#334155] bg-[#0b0f14] accent-[#eab308]"
          />
          Safe Margin & Eyelets
        </label>
      </div>

      {/* Scrollable Vertical Banner Viewport */}
      <div className="studio-grid-bg relative flex max-h-[74vh] min-h-[540px] justify-center overflow-auto p-5">
        <div className="my-auto flex flex-col items-center">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => {
              if (!draggingSlotId) {
                setHoveredSlotId(null);
              }
            }}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            aria-label="FIFA EA FC Graduation X-Banner 60 by 160 cm canvas preview"
            className={`rounded-md border border-[#242d3b] select-none ${
              draggingSlotId
                ? 'cursor-grabbing'
                : hoveredSlotId
                  ? state.freeMoveEnabled
                    ? 'cursor-grab'
                    : 'cursor-pointer'
                  : 'cursor-default'
            }`}
            style={{
              width: `${displayWidthPx}px`,
              aspectRatio: '3 / 8',
              boxShadow: '0 24px 48px rgba(0, 0, 0, 0.65)',
            }}
          />
        </div>

        {renderError && (
          <div
            role="alert"
            className="absolute right-4 bottom-4 left-4 rounded-lg border border-red-500/40 bg-red-950/90 px-3 py-2 text-xs text-red-200"
          >
            {renderError}
          </div>
        )}
      </div>

      {/* Bottom Print Guide & Zoom Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#242d3b] bg-[#0f141c] px-4 py-2.5 text-xs text-[#94a3b8]">
        <div className="flex items-center gap-2.5">
          <label htmlFor="banner-zoom-slider" className="text-[11px] font-medium">
            Zoom
          </label>
          <input
            id="banner-zoom-slider"
            type="range"
            min={30}
            max={100}
            step={2}
            value={previewZoom}
            onChange={(event) => setPreviewZoom(Number(event.target.value))}
            className="h-1.5 w-24 cursor-pointer rounded-lg bg-[#242d3b]"
          />
          <span className="w-9 text-[11px] font-semibold text-[#f8fafc] tabular-nums">
            {previewZoom}%
          </span>
        </div>

        <div
          role="group"
          aria-label="Quick pitch theme switcher"
          className="inline-flex rounded-lg border border-[#242d3b] bg-[#0b0f14] p-0.5"
        >
          {PITCH_THEMES.map((theme) => {
            const active = state.pitchTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChangePitchTheme(theme.id)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-[#1e2736] text-[#f8fafc]'
                    : 'text-[#94a3b8] hover:text-[#f8fafc]'
                }`}
              >
                {theme.id === 'fc-stadium-dark'
                  ? 'Night'
                  : theme.id === 'fc-classic-turf'
                    ? 'Classic'
                    : 'Dark Turf'}
              </button>
            );
          })}
        </div>

        <span className="text-[11px] tabular-nums">
          Filled:{' '}
          <strong className="font-semibold text-[#f8fafc]">
            {metrics.filledSlotsCount}/{metrics.totalVisibleSlots}
          </strong>
        </span>
      </div>
    </section>
  );
}
