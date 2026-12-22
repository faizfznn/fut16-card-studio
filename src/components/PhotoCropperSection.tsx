import { useRef, useState } from 'react';
import { PORTRAIT_ANCHOR } from '../engine/cardRenderer';
import { IMAGE_ACCEPT_ATTR, readLocalImageFile } from '../engine/fileUpload';
import type { PhotoCropState } from '../schemas/cardSchema';

interface PhotoCropperSectionProps {
  photo: PhotoCropState;
  onChange: (patch: Partial<PhotoCropState>) => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function PhotoCropperSection({ photo, onChange }: PhotoCropperSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const panStartRef = useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  async function processFile(file: File | undefined) {
    if (!file) {
      return;
    }
    setIsProcessing(true);
    setUploadError(null);
    try {
      const result = await readLocalImageFile(file);
      if (!result.ok) {
        setUploadError(result.error);
        return;
      }
      onChange({
        dataUrl: result.dataUrl,
        scale: 1.0,
        offsetX: 0,
        offsetY: 0,
      });
    } finally {
      setIsProcessing(false);
    }
  }

  function handleFileInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    void processFile(file);
    event.target.value = '';
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files[0];
    void processFile(file);
  }

  function handleViewportPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!photo.dataUrl) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsPanning(true);
    panStartRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      startX: photo.offsetX,
      startY: photo.offsetY,
    };
  }

  function handleViewportPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const start = panStartRef.current;
    const viewport = viewportRef.current;
    if (!start || !viewport) {
      return;
    }
    const rect = viewport.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const factorX = PORTRAIT_ANCHOR.width / rect.width;
    const factorY = PORTRAIT_ANCHOR.height / rect.height;

    const dx = (event.clientX - start.clientX) * factorX;
    const dy = (event.clientY - start.clientY) * factorY;

    onChange({
      offsetX: Math.round(clamp(start.startX + dx, -160, 160)),
      offsetY: Math.round(clamp(start.startY + dy, -160, 160)),
    });
  }

  function handleViewportPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (panStartRef.current) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      panStartRef.current = null;
      setIsPanning(false);
    }
  }

  function handleViewportWheel(event: React.WheelEvent<HTMLDivElement>) {
    if (!photo.dataUrl) {
      return;
    }
    event.preventDefault();
    const step = event.deltaY < 0 ? 0.1 : -0.1;
    onChange({
      scale: Number(clamp(photo.scale + step, 0.5, 3.0).toFixed(2)),
    });
  }

  const percentOffsetX = (photo.offsetX / PORTRAIT_ANCHOR.width) * 100;
  const percentOffsetY = (photo.offsetY / PORTRAIT_ANCHOR.height) * 100;

  return (
    <section
      id="section-photo"
      className="rounded-xl border border-[#242d3b] bg-[#131922] p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[#f8fafc]">
            Player Photo Upload & Crop
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Upload directly from your device (PNG, JPG, WEBP, HEIC). Zoom up to 300% and drag to crop.
          </p>
        </div>

        {photo.dataUrl && (
          <button
            type="button"
            onClick={() =>
              onChange({ dataUrl: null, scale: 1.0, offsetX: 0, offsetY: 0 })
            }
            className="rounded-lg border border-[#242d3b] bg-[#0b0f14] px-2.5 py-1.5 text-xs font-medium text-[#94a3b8] transition-colors hover:border-red-500/40 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
          >
            Remove
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={IMAGE_ACCEPT_ATTR}
        onChange={handleFileInputChange}
        className="sr-only"
        id="player-photo-upload"
      />

      {!photo.dataUrl ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-7 text-center transition-colors ${
            isDragOver
              ? 'border-[#eab308] bg-[#eab308]/8'
              : 'border-[#334155] bg-[#0b0f14]/70 hover:border-[#475569]'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="mb-2.5 h-7 w-7 text-[#94a3b8]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <p className="text-xs font-medium text-[#f8fafc]">
            Drop player image here or browse local files
          </p>
          <p className="mt-1 text-[11px] text-[#94a3b8]">
            Transparent PNG cutouts work best, or crop any regular photo
          </p>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex h-8 items-center justify-center rounded-lg bg-[#eab308] px-3.5 text-xs font-semibold text-[#0b0f14] transition-colors hover:bg-[#facc15] active:bg-[#ca8a04] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#131922]"
          >
            {isProcessing ? 'Converting Image...' : 'Upload Photo'}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-[156px_1fr]">
          <div className="flex flex-col gap-2">
            <div
              ref={viewportRef}
              onPointerDown={handleViewportPointerDown}
              onPointerMove={handleViewportPointerMove}
              onPointerUp={handleViewportPointerUp}
              onPointerCancel={handleViewportPointerUp}
              onWheel={handleViewportWheel}
              role="application"
              aria-label="Interactive photo crop and pan frame"
              className={`checkerboard-bg relative mx-auto h-[156px] w-[156px] overflow-hidden rounded-lg border border-[#334155] select-none ${
                isPanning ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <img
                src={photo.dataUrl}
                alt="Uploaded player portrait crop preview"
                draggable={false}
                className="pointer-events-none h-full w-full object-cover"
                style={{
                  transform: `translate(${percentOffsetX}%, ${percentOffsetY}%) scale(${photo.scale})`,
                  transformOrigin: 'center center',
                }}
              />
              {/* Rule-of-thirds crop guide overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
              >
                <div className="border-r border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-b border-white/15" />
                <div className="border-r border-white/15" />
                <div className="border-r border-white/15" />
                <div />
              </div>
            </div>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] py-1.5 text-xs font-medium text-[#f8fafc] transition-colors hover:border-[#3b4a62] hover:bg-[#18202c] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
            >
              {isProcessing ? 'Converting...' : 'Replace Photo'}
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="photo-scale-range" className="font-medium text-[#f8fafc]">
                  Zoom / Size
                </label>
                <div className="flex items-center gap-1.5 tabular-nums">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() =>
                      onChange({ scale: Number(clamp(photo.scale - 0.1, 0.5, 3.0).toFixed(2)) })
                    }
                    className="flex h-6 w-6 items-center justify-center rounded border border-[#242d3b] bg-[#0b0f14] text-[#f8fafc] hover:border-[#475569]"
                  >
                    −
                  </button>
                  <span className="w-11 text-center font-semibold text-[#eab308]">
                    {Math.round(photo.scale * 100)}%
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() =>
                      onChange({ scale: Number(clamp(photo.scale + 0.1, 0.5, 3.0).toFixed(2)) })
                    }
                    className="flex h-6 w-6 items-center justify-center rounded border border-[#242d3b] bg-[#0b0f14] text-[#f8fafc] hover:border-[#475569]"
                  >
                    +
                  </button>
                </div>
              </div>
              <input
                id="photo-scale-range"
                type="range"
                min={0.5}
                max={3.0}
                step={0.02}
                value={photo.scale}
                onChange={(event) => onChange({ scale: Number(event.target.value) })}
                className="h-1.5 w-full cursor-pointer rounded-lg bg-[#242d3b]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="photo-offset-x" className="text-[#94a3b8]">
                    Horizontal (X)
                  </label>
                  <span className="font-medium text-[#f8fafc] tabular-nums">
                    {photo.offsetX}
                  </span>
                </div>
                <input
                  id="photo-offset-x"
                  type="range"
                  min={-160}
                  max={160}
                  step={1}
                  value={photo.offsetX}
                  onChange={(event) => onChange({ offsetX: Number(event.target.value) })}
                  className="h-1.5 w-full cursor-pointer rounded-lg bg-[#242d3b]"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <label htmlFor="photo-offset-y" className="text-[#94a3b8]">
                    Vertical (Y)
                  </label>
                  <span className="font-medium text-[#f8fafc] tabular-nums">
                    {photo.offsetY}
                  </span>
                </div>
                <input
                  id="photo-offset-y"
                  type="range"
                  min={-160}
                  max={160}
                  step={1}
                  value={photo.offsetY}
                  onChange={(event) => onChange({ offsetY: Number(event.target.value) })}
                  className="h-1.5 w-full cursor-pointer rounded-lg bg-[#242d3b]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div
                role="group"
                aria-label="Portrait crop boundary mode"
                className="inline-flex rounded-lg border border-[#242d3b] bg-[#0b0f14] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onChange({ clipMode: 'shield' })}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    photo.clipMode === 'shield'
                      ? 'bg-[#1e2736] text-[#f8fafc]'
                      : 'text-[#94a3b8] hover:text-[#f8fafc]'
                  }`}
                >
                  Full Shield
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ clipMode: 'classic' })}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    photo.clipMode === 'classic'
                      ? 'bg-[#1e2736] text-[#f8fafc]'
                      : 'text-[#94a3b8] hover:text-[#f8fafc]'
                  }`}
                >
                  Classic Box
                </button>
              </div>

              <div className="flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#94a3b8]">
                  <input
                    type="checkbox"
                    checked={photo.fadeBottom}
                    onChange={(event) => onChange({ fadeBottom: event.target.checked })}
                    className="h-3.5 w-3.5 rounded border-[#334155] bg-[#0b0f14] accent-[#eab308]"
                  />
                  Soft fade
                </label>

                <button
                  type="button"
                  onClick={() => onChange({ scale: 1.0, offsetX: 0, offsetY: 0 })}
                  className="text-xs font-medium text-[#94a3b8] underline-offset-2 hover:text-[#f8fafc] hover:underline"
                >
                  Center
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {uploadError && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-red-500/40 bg-red-950/60 px-3 py-2 text-xs text-red-200"
        >
          {uploadError}
        </p>
      )}
    </section>
  );
}
