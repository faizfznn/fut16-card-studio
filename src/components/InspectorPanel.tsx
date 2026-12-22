import { useEffect, useState } from 'react';
import {
  CARD_TEMPLATES,
  CHEM_ICON_TONE_OPTIONS,
  CHEM_STYLE_GLYPHS,
  CHEM_TONE_HEX,
  CLUB_PRESETS,
  FEATURED_SKILL_PRESETS,
  GK_ATTRIBUTE_LABELS,
  NATION_PRESETS,
  OUTFIELD_ATTRIBUTE_LABELS,
  getTemplateById,
} from '../data/fut16Presets';
import type { RenderMetrics } from '../engine/cardRenderer';
import {
  CHEM_STYLE_ICON_IDS,
  POSITION_PRESETS,
  cardTemplateIdSchema,
  chemIconToneSchema,
  chemStyleIconIdSchema,
  type BadgeSource,
  type CardAttributeItem,
  type CardState,
  type PhotoCropState,
  type SkillBadgeState,
} from '../schemas/cardSchema';
import { BadgePicker } from './BadgePicker';
import { PhotoCropperSection } from './PhotoCropperSection';

interface InspectorPanelProps {
  state: CardState;
  metrics: RenderMetrics;
  onUpdateField: <K extends keyof CardState>(key: K, value: CardState[K]) => void;
  onUpdateAttributeItem: (
    index: number,
    patch: Partial<Pick<CardAttributeItem, 'label' | 'value'>>,
  ) => void;
  onApplyAttributeLabelPreset: (labels: readonly string[]) => void;
  onUpdatePhoto: (patch: Partial<PhotoCropState>) => void;
  onUpdateSkillBadge: (patch: Partial<SkillBadgeState>) => void;
}

function clampNumeric(raw: string, min: number, max: number, fallback: number): number {
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, parsed));
}

interface StatNumberInputProps {
  id: string;
  ariaLabel: string;
  value: number;
  min: number;
  max: number;
  onCommit: (next: number) => void;
}

function StatNumberInput({
  id,
  ariaLabel,
  value,
  min,
  max,
  onCommit,
}: StatNumberInputProps) {
  const [draft, setDraft] = useState(String(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(String(value));
    }
  }, [value, isFocused]);

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      aria-label={ariaLabel}
      value={isFocused ? draft : String(value)}
      onFocus={() => {
        setIsFocused(true);
        setDraft(String(value));
      }}
      onChange={(event) => {
        const raw = event.target.value;
        if (!/^-?\d*$/.test(raw)) {
          return;
        }
        setDraft(raw);
        if (raw !== '' && raw !== '-') {
          onCommit(clampNumeric(raw, min, max, value));
        }
      }}
      onBlur={() => {
        setIsFocused(false);
        const committed = clampNumeric(draft, min, max, value);
        setDraft(String(committed));
        onCommit(committed);
      }}
      className="w-14 shrink-0 bg-transparent text-left text-sm font-bold text-[#f8fafc] tabular-nums focus:outline-none"
    />
  );
}

export function InspectorPanel({
  state,
  metrics,
  onUpdateField,
  onUpdateAttributeItem,
  onApplyAttributeLabelPreset,
  onUpdatePhoto,
  onUpdateSkillBadge,
}: InspectorPanelProps) {
  const activeTemplate = getTemplateById(state.templateId);
  const resolvedToneKey =
    state.skillBadge.iconTone === 'auto'
      ? activeTemplate.defaultChemTone
      : state.skillBadge.iconTone;
  const activeIconColor = CHEM_TONE_HEX[resolvedToneKey];
  const activeGlyph = CHEM_STYLE_GLYPHS[state.skillBadge.styleIcon];

  const templateCategories = ['Standard', 'TOTW & TOTS', 'Special'] as const;

  return (
    <div className="flex flex-col gap-4">
      {/* Section 1: Card Template & Player Identity */}
      <section
        id="section-identity"
        className="rounded-xl border border-[#242d3b] bg-[#131922] p-4 sm:p-5"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#f8fafc]">
              Card Template & Identity
            </h2>
            <p className="text-xs text-[#94a3b8]">
              18 FIFA 16 rarities, 1–999 OVR rating, and custom position text
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_124px_124px]">
            <div>
              <label
                htmlFor="card-template-select"
                className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
              >
                FIFA 16 Card Rarity
              </label>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 h-3 w-3 rounded-full border border-white/25"
                  style={{ backgroundColor: activeTemplate.swatchHex }}
                />
                <select
                  id="card-template-select"
                  value={state.templateId}
                  onChange={(event) => {
                    const parsed = cardTemplateIdSchema.safeParse(event.target.value);
                    if (parsed.success) {
                      onUpdateField('templateId', parsed.data);
                    }
                  }}
                  className="h-10 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] pr-3 pl-8 text-sm font-medium text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
                >
                  {templateCategories.map((category) => (
                    <optgroup key={category} label={category}>
                      {CARD_TEMPLATES.filter((t) => t.category === category).map(
                        (template) => (
                          <option key={template.id} value={template.id}>
                            {template.name}
                          </option>
                        ),
                      )}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            {/* OVR Rating Stepper (1–999) */}
            <div>
              <label
                htmlFor="player-rating-input"
                className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
              >
                OVR (1–999)
              </label>
              <div className="flex h-10 items-center overflow-hidden rounded-lg border border-[#242d3b] bg-[#0b0f14] focus-within:border-[#eab308] focus-within:ring-1 focus-within:ring-[#eab308]">
                <button
                  type="button"
                  aria-label="Decrease overall rating"
                  onClick={() =>
                    onUpdateField('rating', Math.max(1, state.rating - 1))
                  }
                  className="flex h-full w-8 shrink-0 items-center justify-center text-sm text-[#94a3b8] hover:bg-[#18202c] hover:text-[#f8fafc]"
                >
                  −
                </button>
                <input
                  id="player-rating-input"
                  type="number"
                  min={1}
                  max={999}
                  value={state.rating}
                  onChange={(event) =>
                    onUpdateField(
                      'rating',
                      clampNumeric(event.target.value, 1, 999, state.rating),
                    )
                  }
                  className="h-full w-full min-w-0 bg-transparent text-center text-sm font-bold text-[#f8fafc] tabular-nums focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Increase overall rating"
                  onClick={() =>
                    onUpdateField('rating', Math.min(999, state.rating + 1))
                  }
                  className="flex h-full w-8 shrink-0 items-center justify-center text-sm text-[#94a3b8] hover:bg-[#18202c] hover:text-[#f8fafc]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Custom Position Text Input + Preset Datalist */}
            <div>
              <label
                htmlFor="player-position-input"
                className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
              >
                Position
              </label>
              <input
                id="player-position-input"
                type="text"
                list="fut16-position-presets"
                maxLength={12}
                value={state.position}
                placeholder="ST, CDM..."
                onChange={(event) =>
                  onUpdateField('position', event.target.value.toUpperCase())
                }
                className="h-10 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-sm font-semibold uppercase text-[#f8fafc] placeholder:normal-case placeholder:font-normal placeholder:text-[#64748b] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
              />
              <datalist id="fut16-position-presets">
                {POSITION_PRESETS.map((pos) => (
                  <option key={pos} value={pos} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Auto-Shrinking Player Name Input */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="player-name-input"
                className="text-xs font-medium text-[#94a3b8]"
              >
                Player Name
              </label>
              <span
                className={`text-[11px] font-medium tabular-nums ${
                  metrics.isNameAutoScaled ? 'text-[#eab308]' : 'text-[#94a3b8]'
                }`}
              >
                {metrics.isNameAutoScaled
                  ? `Auto-fit active: ${metrics.fittedNameFontPx.toFixed(1)}px`
                  : `Standard size: ${metrics.fittedNameFontPx.toFixed(1)}px`}
              </span>
            </div>
            <input
              id="player-name-input"
              type="text"
              maxLength={60}
              value={state.playerName}
              placeholder="Enter player name (long names auto-shrink)"
              onChange={(event) =>
                onUpdateField('playerName', event.target.value)
              }
              className="h-10 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-sm font-semibold uppercase tracking-wide text-[#f8fafc] placeholder:normal-case placeholder:font-normal placeholder:tracking-normal placeholder:text-[#64748b] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Local Photo Upload & Interactive Cropper */}
      <PhotoCropperSection photo={state.photo} onChange={onUpdatePhoto} />

      {/* Section 3: Six Editable Core Attributes (Custom Label + Value) */}
      <section
        id="section-stats"
        className="rounded-xl border border-[#242d3b] bg-[#131922] p-4 sm:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#f8fafc]">
              Core Attributes
            </h2>
            <p className="text-xs text-[#94a3b8]">
              Edit both the abbreviation label (e.g. PAC, DRI) and stat value (-999 to 999)
            </p>
          </div>

          <div
            role="group"
            aria-label="Attribute label presets"
            className="inline-flex rounded-lg border border-[#242d3b] bg-[#0b0f14] p-0.5"
          >
            <button
              type="button"
              onClick={() => onApplyAttributeLabelPreset(OUTFIELD_ATTRIBUTE_LABELS)}
              className="rounded-md px-2.5 py-1 text-[11px] font-medium text-[#94a3b8] transition-colors hover:bg-[#1e2736] hover:text-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
            >
              Outfield
            </button>
            <button
              type="button"
              onClick={() => onApplyAttributeLabelPreset(GK_ATTRIBUTE_LABELS)}
              className="rounded-md px-2.5 py-1 text-[11px] font-medium text-[#94a3b8] transition-colors hover:bg-[#1e2736] hover:text-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
            >
              Goalkeeper
            </button>
          </div>
        </div>

        {/* 2-column grid matches left/right attribute columns on the FIFA 16 card */}
        <div className="grid grid-cols-2 gap-2.5">
          {state.attributes.map((attr, index) => (
            <div
              key={attr.id}
              className="flex items-center gap-2 rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 py-2 focus-within:border-[#eab308] focus-within:ring-1 focus-within:ring-[#eab308]"
            >
              <StatNumberInput
                id={`stat-value-${index}`}
                ariaLabel={`Attribute ${index + 1} value`}
                min={-999}
                max={999}
                value={attr.value}
                onCommit={(nextVal) =>
                  onUpdateAttributeItem(index, { value: nextVal })
                }
              />
              <span aria-hidden="true" className="h-4 w-px shrink-0 bg-[#242d3b]" />
              <input
                id={`stat-label-${index}`}
                type="text"
                aria-label={`Attribute ${index + 1} abbreviation`}
                maxLength={8}
                value={attr.label}
                placeholder="STAT"
                onChange={(event) =>
                  onUpdateAttributeItem(index, {
                    label: event.target.value.toUpperCase(),
                  })
                }
                className="w-full min-w-0 bg-transparent text-xs font-semibold uppercase tracking-wide text-[#94a3b8] placeholder:text-[#475569] focus:text-[#f8fafc] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Custom Skill / Chemistry Style Badge (23 Real Icons + Custom Text) */}
      <section
        id="section-skill"
        className="rounded-xl border border-[#242d3b] bg-[#131922] p-4 sm:p-5"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#f8fafc]">
              Skill / Chemistry Badge
            </h2>
            <p className="text-xs text-[#94a3b8]">
              Pick any of 23 authentic chemistry icons and customize the label text freely
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#f8fafc]">
            <input
              type="checkbox"
              checked={state.skillBadge.visible}
              onChange={(event) =>
                onUpdateSkillBadge({ visible: event.target.checked })
              }
              className="h-4 w-4 rounded border-[#334155] bg-[#0b0f14] accent-[#eab308]"
            />
            Show badge
          </label>
        </div>

        <div
          className={`grid gap-3.5 transition-opacity ${
            state.skillBadge.visible ? 'opacity-100' : 'pointer-events-none opacity-45'
          }`}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Chemistry Style Icon Picker */}
            <div>
              <label
                htmlFor="skill-icon-select"
                className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
              >
                Chemistry Icon
              </label>
              <div className="flex items-center gap-2">
                <div
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#242d3b] bg-[#e6c656]/90"
                >
                  <span
                    className="font-fut-icons text-2xl leading-none"
                    style={{ color: activeIconColor }}
                  >
                    {activeGlyph}
                  </span>
                </div>
                <select
                  id="skill-icon-select"
                  value={state.skillBadge.styleIcon}
                  onChange={(event) => {
                    const parsed = chemStyleIconIdSchema.safeParse(event.target.value);
                    if (parsed.success) {
                      onUpdateSkillBadge({ styleIcon: parsed.data });
                    }
                  }}
                  className="h-10 w-full min-w-0 rounded-lg border border-[#242d3b] bg-[#0b0f14] px-2.5 text-xs font-medium text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
                >
                  {CHEM_STYLE_ICON_IDS.map((iconId) => (
                    <option key={iconId} value={iconId}>
                      {iconId}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Icon Color Tone */}
            <div>
              <label
                htmlFor="skill-icon-tone"
                className="mb-1.5 block text-xs font-medium text-[#94a3b8]"
              >
                Icon Color Tone
              </label>
              <select
                id="skill-icon-tone"
                value={state.skillBadge.iconTone}
                onChange={(event) => {
                  const parsed = chemIconToneSchema.safeParse(event.target.value);
                  if (parsed.success) {
                    onUpdateSkillBadge({ iconTone: parsed.data });
                  }
                }}
                className="h-10 w-full min-w-0 rounded-lg border border-[#242d3b] bg-[#0b0f14] px-2.5 text-xs font-medium text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
              >
                {CHEM_ICON_TONE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Free Custom Skill Text */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="skill-label-input"
                className="text-xs font-medium text-[#94a3b8]"
              >
                Custom Skill Text
              </label>
              {metrics.isSkillAutoScaled && (
                <span className="text-[11px] font-medium text-[#eab308] tabular-nums">
                  Auto-fit: {metrics.fittedSkillFontPx.toFixed(1)}px
                </span>
              )}
            </div>
            <input
              id="skill-label-input"
              type="text"
              maxLength={40}
              value={state.skillBadge.label}
              placeholder="Type any custom skill text..."
              onChange={(event) =>
                onUpdateSkillBadge({ label: event.target.value })
              }
              className="h-10 w-full rounded-lg border border-[#242d3b] bg-[#0b0f14] px-3 text-sm font-semibold uppercase tracking-wide text-[#f8fafc] placeholder:normal-case placeholder:font-normal placeholder:text-[#64748b] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
            />
          </div>

          {/* Quick Chemistry Presets (updates both Icon + Text together) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] text-[#94a3b8]">Quick presets:</span>
            {FEATURED_SKILL_PRESETS.map((presetId) => {
              const active = state.skillBadge.styleIcon === presetId;
              return (
                <button
                  key={presetId}
                  type="button"
                  onClick={() =>
                    onUpdateSkillBadge({
                      styleIcon: presetId,
                      label: presetId.toUpperCase(),
                    })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308] ${
                    active
                      ? 'border-[#eab308] bg-[#eab308]/12 text-[#f8fafc]'
                      : 'border-[#242d3b] bg-[#0b0f14] text-[#94a3b8] hover:border-[#3b4a62] hover:text-[#f8fafc]'
                  }`}
                >
                  <span aria-hidden="true" className="font-fut-icons text-sm leading-none">
                    {CHEM_STYLE_GLYPHS[presetId]}
                  </span>
                  {presetId.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Nation & Club Badges */}
      <section
        id="section-badges"
        className="rounded-xl border border-[#242d3b] bg-[#131922] p-4 sm:p-5"
      >
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-[#f8fafc]">
            Nation & Club Badges
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Pick from presets or upload any custom flag or crest image
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <BadgePicker
            id="nation-badge-select"
            label="Nation Flag"
            value={state.nation}
            presets={NATION_PRESETS}
            onChange={(next: BadgeSource) => onUpdateField('nation', next)}
          />
          <BadgePicker
            id="club-badge-select"
            label="Club Crest"
            value={state.club}
            presets={CLUB_PRESETS}
            onChange={(next: BadgeSource) => onUpdateField('club', next)}
          />
        </div>
      </section>
    </div>
  );
}
