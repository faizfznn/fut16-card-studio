import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CardCanvasStage } from './components/CardCanvasStage';
import { InspectorPanel } from './components/InspectorPanel';
import { LineupCanvasStage } from './components/LineupCanvasStage';
import { LineupInspectorPanel } from './components/LineupInspectorPanel';
import { StudioHeader } from './components/StudioHeader';
import {
  DEFAULT_LINEUP_STATE,
  buildSlotsForFormation,
  getExportPresetById,
} from './data/formations';
import { DEFAULT_CARD_STATE } from './data/fut16Presets';
import {
  CARD_EXPORT_SCALE,
  NAME_MAX_FONT_PX,
  SKILL_MAX_FONT_PX,
  renderFifa16Card,
  type RenderMetrics,
} from './engine/cardRenderer';
import {
  clearPersistedLineupState,
  deleteLibraryCard,
  getAllLibraryCards,
  loadPersistedLineupState,
  persistLineupState,
  saveLibraryCard,
} from './engine/libraryDb';
import {
  getVisibleSlots,
  renderLineupBanner,
  type LineupRenderMetrics,
} from './engine/lineupRenderer';
import {
  clearPersistedCardState,
  loadPersistedCardState,
  persistCardState,
} from './engine/storage';
import type {
  CardAttributeItem,
  CardAttributesTuple,
  CardState,
  CardTemplateId,
  PhotoCropState,
  SkillBadgeState,
} from './schemas/cardSchema';
import type {
  BannerCopyState,
  ExportPresetId,
  FormationId,
  LibraryCardItem,
  LineupSlot,
  LineupState,
  PitchThemeId,
  StudioMode,
} from './schemas/lineupSchema';

const INITIAL_CARD_METRICS: RenderMetrics = {
  fittedNameFontPx: NAME_MAX_FONT_PX,
  isNameAutoScaled: false,
  fittedSkillFontPx: SKILL_MAX_FONT_PX,
  isSkillAutoScaled: false,
};

const INITIAL_LINEUP_METRICS: LineupRenderMetrics = {
  fittedHeadlinePx: 74,
  isHeadlineAutoScaled: false,
  filledSlotsCount: 0,
  totalVisibleSlots: 11,
};

function sanitizeFileSlug(value: string): string {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'player';
}

function generateLibraryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function App() {
  const [studioMode, setStudioMode] = useState<StudioMode>('card');

  // Card Creator state
  const [cardState, setCardState] = useState<CardState>(() => loadPersistedCardState());
  const [cardMetrics, setCardMetrics] = useState<RenderMetrics>(INITIAL_CARD_METRICS);
  const [isExportingCard, setIsExportingCard] = useState(false);
  const [isSendingToLineup, setIsSendingToLineup] = useState(false);

  // X-Banner Lineup state
  const [lineupState, setLineupState] = useState<LineupState>(() =>
    loadPersistedLineupState(),
  );
  const [libraryCards, setLibraryCards] = useState<LibraryCardItem[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>('slot-1');
  const [lineupMetrics, setLineupMetrics] =
    useState<LineupRenderMetrics>(INITIAL_LINEUP_METRICS);
  const [isExportingBanner, setIsExportingBanner] = useState(false);

  const [statusNotice, setStatusNotice] = useState<{
    kind: 'info' | 'error';
    message: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);

  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    persistCardState(cardState);
  }, [cardState]);

  useEffect(() => {
    persistLineupState(lineupState);
  }, [lineupState]);

  useEffect(() => {
    let active = true;
    void getAllLibraryCards().then((cards) => {
      if (active) {
        setLibraryCards(cards);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // --- Card Creator Handlers ---

  const handleUpdateCardField = useCallback(
    <K extends keyof CardState>(key: K, value: CardState[K]) => {
      setCardState((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleSelectTemplate = useCallback((templateId: CardTemplateId) => {
    setCardState((prev) => ({ ...prev, templateId }));
  }, []);

  const handleUpdateAttributeItem = useCallback(
    (
      index: number,
      patch: Partial<Pick<CardAttributeItem, 'label' | 'value'>>,
    ) => {
      setCardState((prev) => {
        const next: CardAttributesTuple = [
          index === 0 ? { ...prev.attributes[0], ...patch } : prev.attributes[0],
          index === 1 ? { ...prev.attributes[1], ...patch } : prev.attributes[1],
          index === 2 ? { ...prev.attributes[2], ...patch } : prev.attributes[2],
          index === 3 ? { ...prev.attributes[3], ...patch } : prev.attributes[3],
          index === 4 ? { ...prev.attributes[4], ...patch } : prev.attributes[4],
          index === 5 ? { ...prev.attributes[5], ...patch } : prev.attributes[5],
        ];
        return { ...prev, attributes: next };
      });
    },
    [],
  );

  const handleApplyAttributeLabelPreset = useCallback(
    (labels: readonly string[]) => {
      setCardState((prev) => {
        const next: CardAttributesTuple = [
          { ...prev.attributes[0], label: labels[0] ?? prev.attributes[0].label },
          { ...prev.attributes[1], label: labels[1] ?? prev.attributes[1].label },
          { ...prev.attributes[2], label: labels[2] ?? prev.attributes[2].label },
          { ...prev.attributes[3], label: labels[3] ?? prev.attributes[3].label },
          { ...prev.attributes[4], label: labels[4] ?? prev.attributes[4].label },
          { ...prev.attributes[5], label: labels[5] ?? prev.attributes[5].label },
        ];
        return { ...prev, attributes: next };
      });
    },
    [],
  );

  const handleUpdatePhoto = useCallback((patch: Partial<PhotoCropState>) => {
    setCardState((prev) => ({
      ...prev,
      photo: { ...prev.photo, ...patch },
    }));
  }, []);

  const handleUpdateSkillBadge = useCallback((patch: Partial<SkillBadgeState>) => {
    setCardState((prev) => ({
      ...prev,
      skillBadge: { ...prev.skillBadge, ...patch },
    }));
  }, []);

  const handleResetCard = useCallback(() => {
    clearPersistedCardState();
    setCardState(DEFAULT_CARD_STATE);
    setStatusNotice(null);
  }, []);

  const handleDownloadCardPng = useCallback(async () => {
    setIsExportingCard(true);
    setStatusNotice(null);
    try {
      const exportCanvas = document.createElement('canvas');
      await renderFifa16Card(exportCanvas, cardState, CARD_EXPORT_SCALE);

      const blob = await new Promise<Blob | null>((resolve) => {
        exportCanvas.toBlob((result) => resolve(result), 'image/png');
      });
      if (!blob) {
        throw new Error('Browser could not generate PNG output.');
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `fut16-${sanitizeFileSlug(cardState.playerName)}-${cardState.rating}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      setStatusNotice({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Failed to export card as PNG.',
      });
    } finally {
      setIsExportingCard(false);
    }
  }, [cardState]);

  const handleSendCurrentCardToLineup = useCallback(async () => {
    setIsSendingToLineup(true);
    setStatusNotice(null);
    try {
      const offscreen = document.createElement('canvas');
      await renderFifa16Card(offscreen, cardState, CARD_EXPORT_SCALE);
      const dataUrl = offscreen.toDataURL('image/png');
      const cardName = `${cardState.playerName.trim() || 'Player'} (${cardState.rating})`;
      const newItem: LibraryCardItem = {
        id: generateLibraryId(),
        name: cardName.slice(0, 80),
        dataUrl,
        createdAt: Date.now(),
      };
      await saveLibraryCard(newItem);
      setLibraryCards((prev) => [newItem, ...prev]);

      if (studioMode === 'card') {
        setStatusNotice({
          kind: 'info',
          message: `Saved "${newItem.name}" to your X-Banner Lineup library.`,
          actionLabel: 'Open X-Banner Lineup',
          onAction: () => {
            setStudioMode('lineup');
            setStatusNotice(null);
          },
        });
      }
    } catch (err) {
      setStatusNotice({
        kind: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Could not render active card for lineup library.',
      });
    } finally {
      setIsSendingToLineup(false);
    }
  }, [cardState, studioMode]);

  // --- X-Banner Lineup Handlers ---

  const selectedSlot = useMemo<LineupSlot | null>(() => {
    const visible = getVisibleSlots(lineupState);
    const match = visible.find((s) => s.id === selectedSlotId);
    return match ?? visible[0] ?? null;
  }, [lineupState, selectedSlotId]);

  const handleSelectFormation = useCallback((formation: FormationId) => {
    setLineupState((prev) => ({
      ...prev,
      formation,
      slots: buildSlotsForFormation(formation, prev.slots),
    }));
  }, []);

  const handleResetSlotPositions = useCallback(() => {
    setLineupState((prev) => ({
      ...prev,
      slots: buildSlotsForFormation(prev.formation, prev.slots),
    }));
  }, []);

  const handleToggleManager = useCallback((showManager: boolean) => {
    setLineupState((prev) => ({ ...prev, showManager }));
    if (showManager) {
      setSelectedSlotId('slot-manager');
    }
  }, []);

  const handleToggleFreeMove = useCallback((freeMoveEnabled: boolean) => {
    setLineupState((prev) => ({ ...prev, freeMoveEnabled }));
  }, []);

  const handleChangeCardScale = useCallback((cardScale: number) => {
    setLineupState((prev) => ({ ...prev, cardScale }));
  }, []);

  const handleUpdateSlot = useCallback(
    (
      slotId: string,
      patch: Partial<Pick<LineupSlot, 'label' | 'x' | 'y' | 'cardId'>>,
    ) => {
      setLineupState((prev) => ({
        ...prev,
        slots: prev.slots.map((slot) =>
          slot.id === slotId ? { ...slot, ...patch } : slot,
        ),
      }));
    },
    [],
  );

  const handleMoveSlot = useCallback((slotId: string, x: number, y: number) => {
    setLineupState((prev) => ({
      ...prev,
      slots: prev.slots.map((slot) =>
        slot.id === slotId ? { ...slot, x, y } : slot,
      ),
    }));
  }, []);

  const handleDropCardOnSlot = useCallback((slotId: string, cardId: string) => {
    setLineupState((prev) => ({
      ...prev,
      slots: prev.slots.map((slot) =>
        slot.id === slotId ? { ...slot, cardId } : slot,
      ),
    }));
  }, []);

  const handleAssignCardToSelectedSlot = useCallback(
    (cardId: string) => {
      const targetId = selectedSlot?.id;
      if (!targetId) {
        return;
      }
      setLineupState((prev) => {
        const updatedSlots = prev.slots.map((slot) =>
          slot.id === targetId ? { ...slot, cardId } : slot,
        );
        const visibleAfter = updatedSlots.filter(
          (slot) => prev.showManager || slot.role !== 'manager',
        );
        const nextEmpty = visibleAfter.find(
          (slot) => slot.id !== targetId && slot.cardId === null,
        );
        if (nextEmpty) {
          setSelectedSlotId(nextEmpty.id);
        }
        return { ...prev, slots: updatedSlots };
      });
    },
    [selectedSlot],
  );

  const handleAutoFillEmptySlots = useCallback(() => {
    if (libraryCards.length === 0) {
      return;
    }
    setLineupState((prev) => {
      const alreadyUsed = new Set<string>();
      for (const s of prev.slots) {
        if (s.cardId) {
          alreadyUsed.add(s.cardId);
        }
      }
      const unusedCards = libraryCards.filter((c) => !alreadyUsed.has(c.id));
      const pool = unusedCards.length > 0 ? unusedCards : libraryCards;
      let cursor = 0;

      const updatedSlots = prev.slots.map((slot) => {
        const isVisible = prev.showManager || slot.role !== 'manager';
        if (!isVisible || slot.cardId !== null || cursor >= pool.length) {
          return slot;
        }
        const chosen = pool[cursor];
        cursor += 1;
        return chosen ? { ...slot, cardId: chosen.id } : slot;
      });

      return { ...prev, slots: updatedSlots };
    });
  }, [libraryCards]);

  const handleAddUploadedCards = useCallback((items: readonly LibraryCardItem[]) => {
    setLibraryCards((prev) => [...items, ...prev]);
    for (const item of items) {
      void saveLibraryCard(item);
    }
  }, []);

  const handleDeleteLibraryCard = useCallback((cardId: string) => {
    setLibraryCards((prev) => prev.filter((item) => item.id !== cardId));
    setLineupState((prev) => ({
      ...prev,
      slots: prev.slots.map((slot) =>
        slot.cardId === cardId ? { ...slot, cardId: null } : slot,
      ),
    }));
    void deleteLibraryCard(cardId);
  }, []);

  const handleUpdateBannerCopy = useCallback((patch: Partial<BannerCopyState>) => {
    setLineupState((prev) => ({
      ...prev,
      copy: { ...prev.copy, ...patch },
    }));
  }, []);

  const handleChangePitchTheme = useCallback((pitchTheme: PitchThemeId) => {
    setLineupState((prev) => ({ ...prev, pitchTheme }));
  }, []);

  const handleChangeFloodlight = useCallback((floodlightIntensity: number) => {
    setLineupState((prev) => ({ ...prev, floodlightIntensity }));
  }, []);

  const handleChangeExportPreset = useCallback((exportPreset: ExportPresetId) => {
    setLineupState((prev) => ({ ...prev, exportPreset }));
  }, []);

  const handleResetLineup = useCallback(() => {
    clearPersistedLineupState();
    setLineupState(DEFAULT_LINEUP_STATE);
    setSelectedSlotId('slot-1');
    setStatusNotice(null);
  }, []);

  const handleExportBannerPng = useCallback(async () => {
    setIsExportingBanner(true);
    setStatusNotice(null);
    try {
      const preset = getExportPresetById(lineupState.exportPreset);
      const exportCanvas = document.createElement('canvas');

      await renderLineupBanner(exportCanvas, lineupState, libraryCards, {
        targetWidth: preset.widthPx,
        targetHeight: preset.heightPx,
        selectedSlotId: null,
        hoveredSlotId: null,
        showPrintGuides: false,
        isExport: true,
      });

      const blob = await new Promise<Blob | null>((resolve) => {
        exportCanvas.toBlob((result) => resolve(result), 'image/png');
      });
      if (!blob) {
        throw new Error(
          'Browser could not encode the high-resolution PNG. Try Print HD (2400×6400) if memory is limited.',
        );
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `xbanner-60x160cm-${sanitizeFileSlug(lineupState.copy.headline)}-${preset.widthPx}x${preset.heightPx}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);

      setStatusNotice({
        kind: 'info',
        message: `Exported print-ready X-Banner (${preset.widthPx} × ${preset.heightPx} px · 60 × 160 cm).`,
      });
    } catch (err) {
      setStatusNotice({
        kind: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to export X-Banner PNG.',
      });
    } finally {
      setIsExportingBanner(false);
    }
  }, [lineupState, libraryCards]);

  return (
    <div className="min-h-screen bg-[#0b0f14] text-[#f8fafc]">
      <StudioHeader
        mode={studioMode}
        onChangeMode={(nextMode) => {
          setStudioMode(nextMode);
          setStatusNotice(null);
        }}
        activeTemplateId={cardState.templateId}
        isExportingCard={isExportingCard}
        isSendingToLineup={isSendingToLineup}
        libraryCount={libraryCards.length}
        onSelectTemplate={handleSelectTemplate}
        onSendCardToLineup={() => void handleSendCurrentCardToLineup()}
        onResetCard={handleResetCard}
        onDownloadCardPng={() => void handleDownloadCardPng()}
        activeFormation={lineupState.formation}
        exportPreset={lineupState.exportPreset}
        isExportingBanner={isExportingBanner}
        onSelectFormation={handleSelectFormation}
        onResetLineup={handleResetLineup}
        onExportBannerPng={() => void handleExportBannerPng()}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {statusNotice && (
          <div
            role={statusNotice.kind === 'error' ? 'alert' : 'status'}
            className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs ${
              statusNotice.kind === 'error'
                ? 'border-red-500/40 bg-red-950/70 text-red-200'
                : 'border-[#eab308]/40 bg-[#eab308]/10 text-[#f8fafc]'
            }`}
          >
            <span>{statusNotice.message}</span>
            <div className="flex items-center gap-3">
              {statusNotice.actionLabel && statusNotice.onAction && (
                <button
                  type="button"
                  onClick={statusNotice.onAction}
                  className="rounded-md bg-[#eab308] px-2.5 py-1 text-[11px] font-semibold text-[#0b0f14] hover:bg-[#facc15]"
                >
                  {statusNotice.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                className="font-semibold underline hover:text-white"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {studioMode === 'card' ? (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(360px,460px)_1fr] xl:grid-cols-[480px_1fr]">
            <CardCanvasStage
              state={cardState}
              canvasRef={cardCanvasRef}
              metrics={cardMetrics}
              onMetricsChange={setCardMetrics}
              onUpdatePhoto={handleUpdatePhoto}
            />

            <InspectorPanel
              state={cardState}
              metrics={cardMetrics}
              onUpdateField={handleUpdateCardField}
              onUpdateAttributeItem={handleUpdateAttributeItem}
              onApplyAttributeLabelPreset={handleApplyAttributeLabelPreset}
              onUpdatePhoto={handleUpdatePhoto}
              onUpdateSkillBadge={handleUpdateSkillBadge}
            />
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(380px,470px)_1fr] xl:grid-cols-[500px_1fr]">
            <LineupCanvasStage
              state={lineupState}
              libraryCards={libraryCards}
              selectedSlotId={selectedSlot?.id ?? null}
              metrics={lineupMetrics}
              onSelectSlot={setSelectedSlotId}
              onMoveSlot={handleMoveSlot}
              onDropCardOnSlot={handleDropCardOnSlot}
              onChangePitchTheme={handleChangePitchTheme}
              onMetricsChange={setLineupMetrics}
            />

            <LineupInspectorPanel
              state={lineupState}
              libraryCards={libraryCards}
              selectedSlot={selectedSlot}
              metrics={lineupMetrics}
              isImportingCreatorCard={isSendingToLineup}
              onSelectFormation={handleSelectFormation}
              onResetPositions={handleResetSlotPositions}
              onToggleManager={handleToggleManager}
              onToggleFreeMove={handleToggleFreeMove}
              onChangeCardScale={handleChangeCardScale}
              onUpdateSlot={handleUpdateSlot}
              onUpdateCopy={handleUpdateBannerCopy}
              onChangePitchTheme={handleChangePitchTheme}
              onChangeFloodlight={handleChangeFloodlight}
              onChangeExportPreset={handleChangeExportPreset}
              onAddUploadedCards={handleAddUploadedCards}
              onImportFromCreator={() => void handleSendCurrentCardToLineup()}
              onAssignCardToSelectedSlot={handleAssignCardToSelectedSlot}
              onAutoFillEmptySlots={handleAutoFillEmptySlots}
              onDeleteCard={handleDeleteLibraryCard}
            />
          </div>
        )}
      </main>
    </div>
  );
}
export default App;
