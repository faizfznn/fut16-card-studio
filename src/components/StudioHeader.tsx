import { QUICK_FORMATION_IDS, getExportPresetById } from '../data/formations';
import { CARD_TEMPLATES, QUICK_PRESET_IDS } from '../data/fut16Presets';
import type { CardTemplateId } from '../schemas/cardSchema';
import type {
  ExportPresetId,
  FormationId,
  StudioMode,
} from '../schemas/lineupSchema';

interface StudioHeaderProps {
  mode: StudioMode;
  onChangeMode: (mode: StudioMode) => void;
  // Card Creator props
  activeTemplateId: CardTemplateId;
  isExportingCard: boolean;
  isSendingToLineup: boolean;
  libraryCount: number;
  onSelectTemplate: (id: CardTemplateId) => void;
  onSendCardToLineup: () => void;
  onResetCard: () => void;
  onDownloadCardPng: () => void;
  // X-Banner Lineup props
  activeFormation: FormationId;
  exportPreset: ExportPresetId;
  isExportingBanner: boolean;
  onSelectFormation: (formation: FormationId) => void;
  onResetLineup: () => void;
  onExportBannerPng: () => void;
}

export function StudioHeader({
  mode,
  onChangeMode,
  activeTemplateId,
  isExportingCard,
  isSendingToLineup,
  libraryCount,
  onSelectTemplate,
  onSendCardToLineup,
  onResetCard,
  onDownloadCardPng,
  activeFormation,
  exportPreset,
  isExportingBanner,
  onSelectFormation,
  onResetLineup,
  onExportBannerPng,
}: StudioHeaderProps) {
  const quickTemplates = CARD_TEMPLATES.filter((template) =>
    QUICK_PRESET_IDS.includes(template.id),
  );
  const activeExportSpec = getExportPresetById(exportPreset);

  return (
    <header className="sticky top-0 z-30 border-b border-[#242d3b] bg-[#0b0f14]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Brand + Studio Mode Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#242d3b] bg-[#131922]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-[#eab308]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2L4 5v6.5c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V5l-8-3z" />
                <path d="M9 11h6" />
                <path d="M12 8v7" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-[#f8fafc] leading-tight sm:text-base">
                FUT 16 Card Studio
              </h1>
              <p className="text-[11px] text-[#94a3b8]">
                {mode === 'card'
                  ? 'FIFA 16 Card Creator'
                  : 'X-Banner Lineup · 60 × 160 cm'}
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Studio workspace mode"
            className="inline-flex rounded-lg border border-[#242d3b] bg-[#131922] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'card'}
              onClick={() => onChangeMode('card')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
                mode === 'card'
                  ? 'bg-[#eab308] font-semibold text-[#0b0f14]'
                  : 'text-[#94a3b8] hover:text-[#f8fafc]'
              }`}
            >
              Card Creator
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'lineup'}
              onClick={() => onChangeMode('lineup')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
                mode === 'lineup'
                  ? 'bg-[#eab308] font-semibold text-[#0b0f14]'
                  : 'text-[#94a3b8] hover:text-[#f8fafc]'
              }`}
            >
              X-Banner Lineup
              {libraryCount > 0 && (
                <span
                  className={`rounded px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                    mode === 'lineup'
                      ? 'bg-[#0b0f14]/20 text-[#0b0f14]'
                      : 'bg-[#0b0f14] text-[#eab308]'
                  }`}
                >
                  {libraryCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Middle: Contextual Quick Presets */}
        {mode === 'card' ? (
          <nav
            aria-label="Quick card presets"
            className="order-3 flex w-full items-center gap-1.5 overflow-x-auto pb-0.5 xl:order-2 xl:w-auto xl:pb-0"
          >
            {quickTemplates.map((template) => {
              const isActive = template.id === activeTemplateId;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => onSelectTemplate(template.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
                    isActive
                      ? 'border-[#eab308] bg-[#eab308]/12 text-[#f8fafc]'
                      : 'border-[#242d3b] bg-[#131922] text-[#94a3b8] hover:border-[#374458] hover:text-[#f8fafc]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-white/25"
                    style={{ backgroundColor: template.swatchHex }}
                  />
                  {template.shortName}
                </button>
              );
            })}
          </nav>
        ) : (
          <nav
            aria-label="Quick formation presets"
            className="order-3 flex w-full items-center gap-1.5 overflow-x-auto pb-0.5 xl:order-2 xl:w-auto xl:pb-0"
          >
            {QUICK_FORMATION_IDS.map((fid) => {
              const isActive = fid === activeFormation;
              return (
                <button
                  key={fid}
                  type="button"
                  onClick={() => onSelectFormation(fid)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
                    isActive
                      ? 'border-[#eab308] bg-[#eab308]/12 text-[#f8fafc]'
                      : 'border-[#242d3b] bg-[#131922] text-[#94a3b8] hover:border-[#374458] hover:text-[#f8fafc]'
                  }`}
                >
                  {fid}
                </button>
              );
            })}
            <span className="ml-1 hidden shrink-0 rounded-md border border-[#242d3b] bg-[#131922] px-2.5 py-1.5 text-[11px] font-medium text-[#94a3b8] tabular-nums sm:inline-block">
              {activeExportSpec.shortLabel}
            </span>
          </nav>
        )}

        {/* Right: Contextual Actions */}
        {mode === 'card' ? (
          <div className="order-2 flex items-center gap-2 xl:order-3">
            <button
              type="button"
              disabled={isSendingToLineup}
              onClick={onSendCardToLineup}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#eab308]/45 bg-[#eab308]/10 px-3 text-xs font-semibold text-[#eab308] transition-colors hover:bg-[#eab308]/20 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
            >
              {isSendingToLineup ? 'Saving...' : 'Send to Lineup'}
            </button>
            <button
              type="button"
              onClick={onResetCard}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#242d3b] bg-[#131922] px-3 text-xs font-medium text-[#f8fafc] transition-colors hover:border-[#3a475c] hover:bg-[#1a2230] active:bg-[#101620] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
            >
              Reset Card
            </button>
            <button
              type="button"
              onClick={onDownloadCardPng}
              disabled={isExportingCard}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#eab308] px-4 text-xs font-semibold text-[#0b0f14] transition-colors hover:bg-[#facc15] active:bg-[#ca8a04] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0f14]"
            >
              <svg
                viewBox="0 0 20 20"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 3v9" />
                <path d="M6.5 8.5L10 12l3.5-3.5" />
                <path d="M4 15.5h12" />
              </svg>
              {isExportingCard ? 'Exporting...' : 'Download PNG'}
            </button>
          </div>
        ) : (
          <div className="order-2 flex items-center gap-2 xl:order-3">
            <button
              type="button"
              onClick={onResetLineup}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#242d3b] bg-[#131922] px-3 text-xs font-medium text-[#f8fafc] transition-colors hover:border-[#3a475c] hover:bg-[#1a2230] active:bg-[#101620] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
            >
              Reset Lineup
            </button>
            <button
              type="button"
              onClick={onExportBannerPng}
              disabled={isExportingBanner}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#eab308] px-4 text-xs font-semibold text-[#0b0f14] transition-colors hover:bg-[#facc15] active:bg-[#ca8a04] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0f14]"
            >
              <svg
                viewBox="0 0 20 20"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 3v9" />
                <path d="M6.5 8.5L10 12l3.5-3.5" />
                <path d="M4 15.5h12" />
              </svg>
              {isExportingBanner ? 'Rendering PNG...' : 'Export X-Banner PNG'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
