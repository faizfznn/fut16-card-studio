import { useCallback, useEffect, useRef, useState } from 'react';
import { CardCanvasStage } from './components/CardCanvasStage';
import { InspectorPanel } from './components/InspectorPanel';
import { StudioHeader } from './components/StudioHeader';
import { DEFAULT_CARD_STATE } from './data/fut16Presets';
import {
  CARD_EXPORT_SCALE,
  NAME_MAX_FONT_PX,
  SKILL_MAX_FONT_PX,
  renderFifa16Card,
  type RenderMetrics,
} from './engine/cardRenderer';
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

const INITIAL_METRICS: RenderMetrics = {
  fittedNameFontPx: NAME_MAX_FONT_PX,
  isNameAutoScaled: false,
  fittedSkillFontPx: SKILL_MAX_FONT_PX,
  isSkillAutoScaled: false,
};

function sanitizeFileSlug(value: string): string {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'player';
}

export function App() {
  const [state, setState] = useState<CardState>(() => loadPersistedCardState());
  const [metrics, setMetrics] = useState<RenderMetrics>(INITIAL_METRICS);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    persistCardState(state);
  }, [state]);

  const handleUpdateField = useCallback(
    <K extends keyof CardState>(key: K, value: CardState[K]) => {
      setState((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleSelectTemplate = useCallback((templateId: CardTemplateId) => {
    setState((prev) => ({ ...prev, templateId }));
  }, []);

  const handleUpdateAttributeItem = useCallback(
    (
      index: number,
      patch: Partial<Pick<CardAttributeItem, 'label' | 'value'>>,
    ) => {
      setState((prev) => {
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
      setState((prev) => {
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
    setState((prev) => ({
      ...prev,
      photo: {
        ...prev.photo,
        ...patch,
      },
    }));
  }, []);

  const handleUpdateSkillBadge = useCallback((patch: Partial<SkillBadgeState>) => {
    setState((prev) => ({
      ...prev,
      skillBadge: {
        ...prev.skillBadge,
        ...patch,
      },
    }));
  }, []);

  const handleReset = useCallback(() => {
    clearPersistedCardState();
    setState(DEFAULT_CARD_STATE);
    setExportError(null);
  }, []);

  const handleDownloadPng = useCallback(async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      const exportCanvas = document.createElement('canvas');
      await renderFifa16Card(exportCanvas, state, CARD_EXPORT_SCALE);

      const blob = await new Promise<Blob | null>((resolve) => {
        exportCanvas.toBlob((result) => resolve(result), 'image/png');
      });

      if (!blob) {
        throw new Error('Browser could not generate PNG output.');
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `fut16-${sanitizeFileSlug(state.playerName)}-${state.rating}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to export card as PNG.';
      setExportError(message);
    } finally {
      setIsExporting(false);
    }
  }, [state]);

  return (
    <div className="min-h-screen bg-[#0b0f14] text-[#f8fafc]">
      <StudioHeader
        activeTemplateId={state.templateId}
        isExporting={isExporting}
        onSelectTemplate={handleSelectTemplate}
        onReset={handleReset}
        onDownloadPng={() => void handleDownloadPng()}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {exportError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between rounded-lg border border-red-500/40 bg-red-950/70 px-4 py-2.5 text-xs text-red-200"
          >
            <span>{exportError}</span>
            <button
              type="button"
              onClick={() => setExportError(null)}
              className="ml-4 font-semibold underline hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(360px,460px)_1fr] xl:grid-cols-[480px_1fr]">
          <CardCanvasStage
            state={state}
            canvasRef={canvasRef}
            metrics={metrics}
            onMetricsChange={setMetrics}
            onUpdatePhoto={handleUpdatePhoto}
          />

          <InspectorPanel
            state={state}
            metrics={metrics}
            onUpdateField={handleUpdateField}
            onUpdateAttributeItem={handleUpdateAttributeItem}
            onApplyAttributeLabelPreset={handleApplyAttributeLabelPreset}
            onUpdatePhoto={handleUpdatePhoto}
            onUpdateSkillBadge={handleUpdateSkillBadge}
          />
        </div>
      </main>
    </div>
  );
}
export default App;
