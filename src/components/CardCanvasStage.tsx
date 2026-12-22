import { useEffect, useRef, useState } from 'react';
import {
  CARD_BASE_HEIGHT,
  CARD_BASE_WIDTH,
  CARD_EXPORT_SCALE,
  renderFifa16Card,
  type RenderMetrics,
} from '../engine/cardRenderer';
import type { CardState, PhotoCropState } from '../schemas/cardSchema';

export type StageBackdrop = 'studio' | 'transparent';

interface CardCanvasStageProps {
  state: CardState;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  metrics: RenderMetrics;
  onMetricsChange: (metrics: RenderMetrics) => void;
  onUpdatePhoto: (patch: Partial<PhotoCropState>) => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function CardCanvasStage({
  state,
  canvasRef,
  metrics,
  onMetricsChange,
  onUpdatePhoto,
}: CardCanvasStageProps) {
  const [backdrop, setBackdrop] = useState<StageBackdrop>('studio');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const dragOriginRef = useRef<{
    pointerX: number;
    pointerY: number;
    startOffsetX: number;
    startOffsetY: number;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function draw() {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }

      try {
        if ('fonts' in document) {
          await document.fonts.ready;
        }
        const nextMetrics = await renderFifa16Card(canvas, state, CARD_EXPORT_SCALE);
        if (!cancelled) {
          setRenderError(null);
          onMetricsChange(nextMetrics);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : 'Unable to render FIFA 16 card canvas.';
          setRenderError(message);
        }
      }
    }

    void draw();
    return () => {
      cancelled = true;
    };
  }, [state, canvasRef, onMetricsChange]);

  const hasUploadedPhoto = state.photo.dataUrl !== null;

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!hasUploadedPhoto) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      startOffsetX: state.photo.offsetX,
      startOffsetY: state.photo.offsetY,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const origin = dragOriginRef.current;
    const canvas = canvasRef.current;
    if (!origin || !canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const basePerPixelX = CARD_BASE_WIDTH / rect.width;
    const basePerPixelY = CARD_BASE_HEIGHT / rect.height;

    const deltaX = (event.clientX - origin.pointerX) * basePerPixelX;
    const deltaY = (event.clientY - origin.pointerY) * basePerPixelY;

    onUpdatePhoto({
      offsetX: Math.round(clamp(origin.startOffsetX + deltaX, -160, 160)),
      offsetY: Math.round(clamp(origin.startOffsetY + deltaY, -160, 160)),
    });
  }

  function handlePointerUp(event: React.PointerEvent<HTMLCanvasElement>) {
    if (dragOriginRef.current) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      dragOriginRef.current = null;
      setIsDragging(false);
    }
  }

  function handleWheel(event: React.WheelEvent<HTMLCanvasElement>) {
    if (!hasUploadedPhoto) {
      return;
    }
    event.preventDefault();
    const step = event.deltaY < 0 ? 0.08 : -0.08;
    const nextScale = Number(clamp(state.photo.scale + step, 0.5, 3.0).toFixed(2));
    onUpdatePhoto({ scale: nextScale });
  }

  return (
    <section
      aria-label="Live FIFA 16 card preview"
      className="flex flex-col rounded-xl border border-[#242d3b] bg-[#131922] lg:sticky lg:top-[76px]"
    >
      <div className="flex items-center justify-between border-b border-[#242d3b] px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-[#f8fafc]">Live Card Canvas</h2>
          <span className="rounded-md border border-[#242d3b] bg-[#0b0f14] px-2 py-0.5 text-[11px] font-medium text-[#94a3b8] tabular-nums">
            {CARD_BASE_WIDTH * CARD_EXPORT_SCALE} × {CARD_BASE_HEIGHT * CARD_EXPORT_SCALE} px
          </span>
        </div>

        <div
          role="group"
          aria-label="Canvas backdrop style"
          className="inline-flex rounded-lg border border-[#242d3b] bg-[#0b0f14] p-0.5"
        >
          <button
            type="button"
            onClick={() => setBackdrop('studio')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
              backdrop === 'studio'
                ? 'bg-[#1e2736] text-[#f8fafc]'
                : 'text-[#94a3b8] hover:text-[#f8fafc]'
            }`}
          >
            Studio Dark
          </button>
          <button
            type="button"
            onClick={() => setBackdrop('transparent')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
              backdrop === 'transparent'
                ? 'bg-[#1e2736] text-[#f8fafc]'
                : 'text-[#94a3b8] hover:text-[#f8fafc]'
            }`}
          >
            Transparent
          </button>
        </div>
      </div>

      <div
        className={`relative flex min-h-[470px] flex-1 items-center justify-center p-6 sm:min-h-[560px] ${
          backdrop === 'transparent' ? 'checkerboard-bg' : 'studio-grid-bg'
        }`}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          aria-label="FIFA 16 Ultimate Team player card preview"
          className={`w-[272px] select-none sm:w-[318px] ${
            hasUploadedPhoto
              ? isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-default'
          }`}
          style={{
            aspectRatio: `${CARD_BASE_WIDTH} / ${CARD_BASE_HEIGHT}`,
            filter: 'drop-shadow(0 20px 30px rgba(0, 0, 0, 0.55))',
          }}
        />

        {renderError && (
          <div
            role="alert"
            className="absolute bottom-4 left-4 right-4 rounded-lg border border-red-500/40 bg-red-950/90 px-3 py-2 text-xs text-red-200"
          >
            {renderError}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#242d3b] bg-[#0f141c] px-4 py-2.5 text-xs text-[#94a3b8]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
          <span>
            Portrait Zoom:{' '}
            <strong className="font-semibold text-[#f8fafc]">
              {Math.round(state.photo.scale * 100)}%
            </strong>
          </span>
          <span>
            Name Fit:{' '}
            <strong
              className={`font-semibold ${
                metrics.isNameAutoScaled ? 'text-[#eab308]' : 'text-[#f8fafc]'
              }`}
            >
              {metrics.fittedNameFontPx.toFixed(1)}px
              {metrics.isNameAutoScaled ? ' (Auto-shrunk)' : ''}
            </strong>
          </span>
        </div>

        <p className="text-[11px] text-[#94a3b8]">
          {hasUploadedPhoto
            ? 'Drag on card to reposition portrait · Scroll to zoom'
            : 'Upload a local photo on the right to crop & scale'}
        </p>
      </div>
    </section>
  );
}
