import { useRef, useState } from 'react';
import {
  EXPORT_PRESETS,
  FORMATIONS,
  PITCH_THEMES,
  getExportPresetById,
} from '../data/formations';
import { IMAGE_ACCEPT_ATTR, readLocalImageFile } from '../engine/fileUpload';
import type { LineupRenderMetrics } from '../engine/lineupRenderer';
import {
  exportPresetIdSchema,
  formationIdSchema,
  pitchThemeIdSchema,
  type BannerCopyState,
  type ExportPresetId,
  type FormationId,
  type LibraryCardItem,
  type LineupSlot,
  type LineupState,
  type PitchThemeId,
} from '../schemas/lineupSchema';
import { CardLibraryTray } from './CardLibraryTray';

interface LineupInspectorPanelProps {
  state: LineupState;
  libraryCards: readonly LibraryCardItem[];
  selectedSlot: LineupSlot | null;
  metrics: LineupRenderMetrics;
  isImportingCreatorCard: boolean;
  onSelectFormation: (formation: FormationId) => void;
  onResetPositions: () => void;
  onToggleManager: (show: boolean) => void;
  onToggleFreeMove: (enabled: boolean) => void;
  onChangeCardScale: (scale: number) => void;
  onUpdateSlot: (
    slotId: string,
    patch: Partial<Pick<LineupSlot, 'label' | 'x' | 'y' | 'cardId'>>,
  ) => void;
  onUpdateCopy: (patch: Partial<BannerCopyState>) => void;
  onChangePitchTheme: (theme: PitchThemeId) => void;
  onChangeFloodlight: (intensity: number) => void;
  onChangeExportPreset: (preset: ExportPresetId) => void;
  onAddUploadedCards: (items: readonly LibraryCardItem[]) => void;
  onImportFromCreator: () => void;
  onAssignCardToSelectedSlot: (cardId: string) => void;
  onAutoFillEmptySlots: () => void;
  onDeleteCard: (cardId: string) => void;
}

export function LineupInspectorPanel({
  state,
  libraryCards,
  selectedSlot,
  metrics,
  isImportingCreatorCard,
  onSelectFormation,
  onResetPositions,
  onToggleManager,
  onToggleFreeMove,
  onChangeCardScale,
  onUpdateSlot,
  onUpdateCopy,
  onChangePitchTheme,
  onChangeFloodlight,
  onChangeExportPreset,
  onAddUploadedCards,
  onImportFromCreator,
  onAssignCardToSelectedSlot,
  onAutoFillEmptySlots,
  onDeleteCard,
}: LineupInspectorPanelProps) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [isLogoLoading, setIsLogoLoading] = useState(false);

  const activeExportPreset = getExportPresetById(state.exportPreset);

  async function handleCampusLogoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    setIsLogoLoading(true);
    setLogoError(null);
    try {
      const result = await readLocalImageFile(file);
      if (!result.ok) {
        setLogoError(result.error);
        return;
      }
      onUpdateCopy({ campusLogoDataUrl: result.dataUrl });
    } finally {
      setIsLogoLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Multi-Card Upload Library */}
      <CardLibraryTray
        cards={libraryCards}
        slots={state.slots}
        selectedSlot={selectedSlot}
        isImportingCreatorCard={isImportingCreatorCard}
        onAddUploadedCards={onAddUploadedCards}
        onImportFromCreator={onImportFromCreator}
        onAssignCardToSelectedSlot={onAssignCardToSelectedSlot}
        onAutoFillEmptySlots={onAutoFillEmptySlots}
        onDeleteCard={onDeleteCard}
      />

      {/* 2. Tactical Formation & Selected Slot Controls */}
      <section
        id="lineup-section-formation"
        className="rounded-xl border border-[#242d3b] bg-[#131922] p-4 sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#f8fafc]">
              Formation & Slot Layout
            </h2>
            <p className="text-xs text-[#94a3b8]">
              Pick a formation, scale cards, or enable free drag on the pitch
            </p>
          </div>
          <button
            type="button"
            onClick={onResetPositions}
            className="rounded-lg border border-[#242d3b] bg-[#0b0f14] px-2.5 py-1.5 text-[11px] font-medium text-[#94a3b8] transition-colors hover:border-[#3b4a62] hover:text-[#f8fafc]"
          >
            Reset Positions
          </button>
        </div>

        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lineup-formation-select"
                className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
              >
                Tactical Formation
              </label>
              <select
                id="lineup-formation-select"
                value={state.formation}
                onChange={(event) => {
                  const parsed = formationIdSchema.safeParse(event.target.value);
                  if (parsed.success) {
                    onSelectFormation(parsed.data);
                  }
                }}
                className="h-10 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-sm font-medium text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
              >
                {FORMATIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="lineup-card-scale" className="font-medium text-[#94a3b8]">
                  Card Size Scale
                </label>
                <span className="font-semibold text-[#eab308] tabular-nums">
                  {Math.round(state.cardScale * 100)}%
                </span>
              </div>
              <div className="flex h-10 items-center rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3">
                <input
                  id="lineup-card-scale"
                  type="range"
                  min={0.65}
                  max={1.35}
                  step={0.02}
                  value={state.cardScale}
                  onChange={(event) => onChangeCardScale(Number(event.target.value))}
                  className="h-1.5 w-full cursor-pointer rounded-lg bg-[#242d3b]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#f8fafc]">
              <input
                id="toggle-manager-slot"
                type="checkbox"
                checked={state.showManager}
                onChange={(event) => onToggleManager(event.target.checked)}
                className="h-4 w-4 rounded border-[#334155] bg-[#0b0f14] accent-[#eab308]"
              />
              Show Manager (MGR) slot
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#f8fafc]">
              <input
                id="toggle-free-move"
                type="checkbox"
                checked={state.freeMoveEnabled}
                onChange={(event) => onToggleFreeMove(event.target.checked)}
                className="h-4 w-4 rounded border-[#334155] bg-[#0b0f14] accent-[#eab308]"
              />
              Drag slots freely on pitch
            </label>
          </div>

          {/* Selected Slot Inspector */}
          {selectedSlot && (
            <div className="rounded-lg border border-[#242d3b] bg-[#0b0f14] p-3.5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#eab308]/15 px-2 py-0.5 text-[11px] font-semibold text-[#eab308]">
                    {selectedSlot.role === 'manager' ? 'Manager Slot' : 'Active Slot'}
                  </span>
                  <span className="text-xs font-semibold text-[#f8fafc]">
                    {selectedSlot.label}
                  </span>
                </div>

                {selectedSlot.cardId && (
                  <button
                    type="button"
                    onClick={() => onUpdateSlot(selectedSlot.id, { cardId: null })}
                    className="rounded-md border border-[#242d3b] bg-[#131922] px-2 py-1 text-[11px] font-medium text-[#94a3b8] hover:border-red-500/40 hover:text-red-300"
                  >
                    Clear Card
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-[140px_1fr_1fr]">
                <div>
                  <label
                    htmlFor="selected-slot-label"
                    className="mb-1 block text-[11px] font-medium text-[#94a3b8]"
                  >
                    Position Pill Text
                  </label>
                  <input
                    id="selected-slot-label"
                    type="text"
                    maxLength={12}
                    value={selectedSlot.label}
                    onChange={(event) =>
                      onUpdateSlot(selectedSlot.id, {
                        label: event.target.value.toUpperCase(),
                      })
                    }
                    className="h-9 w-full rounded-lg border border-[#242d3b] bg-[#131922] px-2.5 text-xs font-semibold uppercase text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <label htmlFor="selected-slot-x" className="text-[#94a3b8]">
                      Horizontal X
                    </label>
                    <span className="font-medium text-[#f8fafc] tabular-nums">
                      {Math.round(selectedSlot.x * 100)}%
                    </span>
                  </div>
                  <div className="flex h-9 items-center">
                    <input
                      id="selected-slot-x"
                      type="range"
                      min={0.08}
                      max={0.92}
                      step={0.005}
                      value={selectedSlot.x}
                      onChange={(event) =>
                        onUpdateSlot(selectedSlot.id, {
                          x: Number(event.target.value),
                        })
                      }
                      className="h-1.5 w-full cursor-pointer rounded-lg bg-[#242d3b]"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <label htmlFor="selected-slot-y" className="text-[#94a3b8]">
                      Vertical Y
                    </label>
                    <span className="font-medium text-[#f8fafc] tabular-nums">
                      {Math.round(selectedSlot.y * 100)}%
                    </span>
                  </div>
                  <div className="flex h-9 items-center">
                    <input
                      id="selected-slot-y"
                      type="range"
                      min={0.06}
                      max={0.94}
                      step={0.005}
                      value={selectedSlot.y}
                      onChange={(event) =>
                        onUpdateSlot(selectedSlot.id, {
                          y: Number(event.target.value),
                        })
                      }
                      className="h-1.5 w-full cursor-pointer rounded-lg bg-[#242d3b]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Graduation Banner Copy & Campus Branding */}
      <section
        id="lineup-section-copy"
        className="rounded-xl border border-[#242d3b] bg-[#131922] p-4 sm:p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#f8fafc]">
              Graduation Copy & Branding
            </h2>
            <p className="text-xs text-[#94a3b8]">
              Customize top banner title, graduate name/degree, footer, and campus logo
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#f8fafc]">
            <input
              type="checkbox"
              checked={state.copy.showFormationBadge}
              onChange={(event) =>
                onUpdateCopy({ showFormationBadge: event.target.checked })
              }
              className="h-4 w-4 rounded border-[#334155] bg-[#0b0f14] accent-[#eab308]"
            />
            Formation pill
          </label>
        </div>

        <div className="grid gap-3.5">
          <div>
            <label
              htmlFor="banner-eyebrow-input"
              className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
            >
              Top Tag / Eyebrow
            </label>
            <input
              id="banner-eyebrow-input"
              type="text"
              maxLength={50}
              value={state.copy.eyebrow}
              placeholder="CLASS OF 2026 · STARTING XI"
              onChange={(event) => onUpdateCopy({ eyebrow: event.target.value })}
              className="h-9 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-xs font-medium uppercase tracking-wide text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="banner-headline-input"
                className="text-xs font-medium text-[#94a3b8]"
              >
                Main Banner Headline
              </label>
              <span
                className={`text-[11px] font-medium tabular-nums ${
                  metrics.isHeadlineAutoScaled ? 'text-[#eab308]' : 'text-[#94a3b8]'
                }`}
              >
                {metrics.isHeadlineAutoScaled
                  ? `Auto-fit: ${metrics.fittedHeadlinePx}px`
                  : `${metrics.fittedHeadlinePx}px`}
              </span>
            </div>
            <input
              id="banner-headline-input"
              type="text"
              maxLength={60}
              value={state.copy.headline}
              placeholder="GRADUATION XI"
              onChange={(event) => onUpdateCopy({ headline: event.target.value })}
              className="h-10 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-sm font-semibold uppercase tracking-wide text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
            />
          </div>

          <div>
            <label
              htmlFor="banner-subheadline-input"
              className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
            >
              Graduate Name & Degree / Major
            </label>
            <input
              id="banner-subheadline-input"
              type="text"
              maxLength={90}
              value={state.copy.subheadline}
              placeholder="MUHAMMAD FAIZ FAUZAN, S.KOM"
              onChange={(event) => onUpdateCopy({ subheadline: event.target.value })}
              className="h-9 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-xs font-semibold uppercase tracking-wide text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="banner-footer-left"
                className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
              >
                Footer Left
              </label>
              <input
                id="banner-footer-left"
                type="text"
                maxLength={60}
                value={state.copy.footerLeft}
                onChange={(event) => onUpdateCopy({ footerLeft: event.target.value })}
                className="h-9 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-xs uppercase text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
              />
            </div>

            <div>
              <label
                htmlFor="banner-footer-right"
                className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
              >
                Footer Right
              </label>
              <input
                id="banner-footer-right"
                type="text"
                maxLength={60}
                value={state.copy.footerRight}
                onChange={(event) => onUpdateCopy({ footerRight: event.target.value })}
                className="h-9 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-xs uppercase text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
              />
            </div>
          </div>

          {/* Optional University / Faculty Crest Upload */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#242d3b] bg-[#131922] p-1">
                {state.copy.campusLogoDataUrl ? (
                  <img
                    src={state.copy.campusLogoDataUrl}
                    alt="Campus logo preview"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-[10px] text-[#64748b]">Logo</span>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-[#f8fafc]">
                  University / Faculty Crest (Optional)
                </p>
                <p className="text-[11px] text-[#94a3b8]">
                  Displayed above the banner headline
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                ref={logoInputRef}
                type="file"
                accept={IMAGE_ACCEPT_ATTR}
                onChange={(event) => void handleCampusLogoUpload(event)}
                className="sr-only"
              />
              <button
                type="button"
                disabled={isLogoLoading}
                onClick={() => logoInputRef.current?.click()}
                className="rounded-md border border-[#242d3b] bg-[#131922] px-2.5 py-1.5 text-[11px] font-medium text-[#f8fafc] hover:border-[#3b4a62] hover:bg-[#1a2230]"
              >
                {isLogoLoading ? 'Loading...' : 'Upload Logo'}
              </button>
              {state.copy.campusLogoDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateCopy({ campusLogoDataUrl: null })}
                  className="rounded-md border border-[#242d3b] bg-[#131922] px-2 py-1.5 text-[11px] font-medium text-[#94a3b8] hover:text-red-300"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {logoError && (
            <p role="alert" className="text-xs text-red-300">
              {logoError}
            </p>
          )}
        </div>
      </section>

      {/* 4. EA FC Pitch Theme & Print Export Settings */}
      <section
        id="lineup-section-export"
        className="rounded-xl border border-[#242d3b] bg-[#131922] p-4 sm:p-5"
      >
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-[#f8fafc]">
            EA FC Pitch & Print Export (60 × 160 cm)
          </h2>
          <p className="text-xs text-[#94a3b8]">
            High-DPI procedural pitch tuned for Indonesian X-Banner vinyl printing
          </p>
        </div>

        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pitch-theme-select"
                className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
              >
                EA FC Pitch Theme
              </label>
              <select
                id="pitch-theme-select"
                value={state.pitchTheme}
                onChange={(event) => {
                  const parsed = pitchThemeIdSchema.safeParse(event.target.value);
                  if (parsed.success) {
                    onChangePitchTheme(parsed.data);
                  }
                }}
                className="h-10 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-xs font-medium text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
              >
                {PITCH_THEMES.map((theme) => (
                  <option key={theme.id} value={theme.id}>
                    {theme.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label
                  htmlFor="pitch-floodlight-slider"
                  className="font-medium text-[#94a3b8]"
                >
                  Stadium Floodlights
                </label>
                <span className="font-semibold text-[#f8fafc] tabular-nums">
                  {Math.round(state.floodlightIntensity * 100)}%
                </span>
              </div>
              <div className="flex h-10 items-center rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3">
                <input
                  id="pitch-floodlight-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.04}
                  value={state.floodlightIntensity}
                  onChange={(event) => onChangeFloodlight(Number(event.target.value))}
                  className="h-1.5 w-full cursor-pointer rounded-lg bg-[#242d3b]"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="export-resolution-select"
              className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
            >
              Export Print Resolution
            </label>
            <select
              id="export-resolution-select"
              value={state.exportPreset}
              onChange={(event) => {
                const parsed = exportPresetIdSchema.safeParse(event.target.value);
                if (parsed.success) {
                  onChangeExportPreset(parsed.data);
                }
              }}
              className="h-10 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-xs font-medium text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
            >
              {EXPORT_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] text-[#94a3b8] tabular-nums">
              Physical print size: <strong className="text-[#f8fafc]">60 cm × 160 cm</strong> ·{' '}
              {activeExportPreset.widthPx} × {activeExportPreset.heightPx} px ({activeExportPreset.dpiLabel}) — {activeExportPreset.note}.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
