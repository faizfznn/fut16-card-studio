import { CARD_TEMPLATES, QUICK_PRESET_IDS } from '../data/fut16Presets';
import type { CardTemplateId } from '../schemas/cardSchema';

interface StudioHeaderProps {
  activeTemplateId: CardTemplateId;
  isExporting: boolean;
  onSelectTemplate: (id: CardTemplateId) => void;
  onReset: () => void;
  onDownloadPng: () => void;
}

export function StudioHeader({
  activeTemplateId,
  isExporting,
  onSelectTemplate,
  onReset,
  onDownloadPng,
}: StudioHeaderProps) {
  const quickTemplates = CARD_TEMPLATES.filter((template) =>
    QUICK_PRESET_IDS.includes(template.id),
  );

  return (
    <header className="sticky top-0 z-30 border-b border-[#242d3b] bg-[#0b0f14]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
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
            <h1 className="text-base font-semibold tracking-tight text-[#f8fafc] leading-tight">
              FUT 16 Card Studio
            </h1>
            <p className="text-xs text-[#94a3b8]">
              FIFA 16 Ultimate Team Card Creator
            </p>
          </div>
        </div>

        <nav
          aria-label="Quick card presets"
          className="order-3 flex w-full items-center gap-1.5 overflow-x-auto pb-0.5 lg:order-2 lg:w-auto lg:pb-0"
        >
          {quickTemplates.map((template) => {
            const isActive = template.id === activeTemplateId;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => onSelectTemplate(template.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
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

        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[#242d3b] bg-[#131922] px-3 text-xs font-medium text-[#f8fafc] transition-colors hover:border-[#3a475c] hover:bg-[#1a2230] active:bg-[#101620] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
          >
            Reset Card
          </button>
          <button
            type="button"
            onClick={onDownloadPng}
            disabled={isExporting}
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
            {isExporting ? 'Exporting...' : 'Download PNG'}
          </button>
        </div>
      </div>
    </header>
  );
}
