import { useRef, useState } from 'react';
import { IMAGE_ACCEPT_ATTR, readLocalImageFile } from '../engine/fileUpload';
import type { LibraryCardItem, LineupSlot } from '../schemas/lineupSchema';

interface CardLibraryTrayProps {
  cards: readonly LibraryCardItem[];
  slots: readonly LineupSlot[];
  selectedSlot: LineupSlot | null;
  isImportingCreatorCard: boolean;
  onAddUploadedCards: (items: readonly LibraryCardItem[]) => void;
  onImportFromCreator: () => void;
  onAssignCardToSelectedSlot: (cardId: string) => void;
  onAutoFillEmptySlots: () => void;
  onDeleteCard: (cardId: string) => void;
}

function createCardId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function stripFileExtension(fileName: string): string {
  const cleaned = fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  return cleaned.slice(0, 80) || 'Player Card';
}

export function CardLibraryTray({
  cards,
  slots,
  selectedSlot,
  isImportingCreatorCard,
  onAddUploadedCards,
  onImportFromCreator,
  onAssignCardToSelectedSlot,
  onAutoFillEmptySlots,
  onDeleteCard,
}: CardLibraryTrayProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const placedCardIds = new Set<string>();
  for (const slot of slots) {
    if (slot.cardId) {
      placedCardIds.add(slot.cardId);
    }
  }

  async function processFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) {
      return;
    }
    setIsUploading(true);
    setUploadError(null);

    const newCards: LibraryCardItem[] = [];
    const errors: string[] = [];

    try {
      const files = Array.from(fileList);
      for (const file of files) {
        const result = await readLocalImageFile(file);
        if (result.ok) {
          newCards.push({
            id: createCardId(),
            name: stripFileExtension(result.fileName),
            dataUrl: result.dataUrl,
            createdAt: Date.now() + newCards.length,
          });
        } else {
          errors.push(`${file.name}: ${result.error}`);
        }
      }

      if (newCards.length > 0) {
        onAddUploadedCards(newCards);
      }
      if (errors.length > 0) {
        setUploadError(errors.slice(0, 2).join(' · '));
      }
    } finally {
      setIsUploading(false);
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    void processFiles(event.target.files);
    event.target.value = '';
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragOver(false);
    void processFiles(event.dataTransfer.files);
  }

  return (
    <section
      id="lineup-section-library"
      className="rounded-xl border border-[#242d3b] bg-[#131922] p-4 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[#f8fafc]">
            Card Library (Bench Tray)
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Upload multiple card images (PNG, JPG, WEBP, HEIC) or import directly from Card Creator
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {cards.length > 0 && (
            <button
              type="button"
              onClick={onAutoFillEmptySlots}
              className="rounded-lg border border-[#242d3b] bg-[#0b0f14] px-2.5 py-1.5 text-[11px] font-medium text-[#f8fafc] transition-colors hover:border-[#3b4a62] hover:bg-[#18202c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
            >
              Auto-Fill Pitch
            </button>
          )}
          <button
            type="button"
            disabled={isImportingCreatorCard}
            onClick={onImportFromCreator}
            className="rounded-lg border border-[#eab308]/40 bg-[#eab308]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#eab308] transition-colors hover:bg-[#eab308]/20 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
          >
            {isImportingCreatorCard ? 'Importing...' : '+ Add from Card Creator'}
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        id="lineup-cards-upload"
        type="file"
        multiple
        accept={IMAGE_ACCEPT_ATTR}
        onChange={handleFileChange}
        className="sr-only"
      />

      {/* Multi-file dropzone */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed px-3.5 py-3 transition-colors ${
          isDragOver
            ? 'border-[#eab308] bg-[#eab308]/10'
            : 'border-[#334155] bg-[#0b0f14]/80 hover:border-[#475569]'
        }`}
      >
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#f8fafc]">
            Drop player card PNG/HEIC files here
          </p>
          <p className="text-[11px] text-[#94a3b8]">
            {selectedSlot
              ? `Click any card below to place into selected slot (${selectedSlot.label})`
              : 'Click a slot on the pitch, then pick a card below'}
          </p>
        </div>
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-[#eab308] px-3 text-xs font-semibold text-[#0b0f14] transition-colors hover:bg-[#facc15] active:bg-[#ca8a04] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
        >
          {isUploading ? 'Processing...' : 'Upload Cards'}
        </button>
      </div>

      {uploadError && (
        <p
          role="alert"
          className="mt-2.5 rounded-lg border border-red-500/40 bg-red-950/60 px-3 py-2 text-xs text-red-200"
        >
          {uploadError}
        </p>
      )}

      {/* Thumbnail Grid */}
      {cards.length === 0 ? (
        <div className="mt-3 rounded-lg border border-[#242d3b] bg-[#0b0f14]/50 px-4 py-6 text-center">
          <p className="text-xs font-medium text-[#94a3b8]">
            No cards in library yet. Upload exported FIFA 16 cards or click &ldquo;+ Add from Card Creator&rdquo;.
          </p>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {cards.map((card) => {
            const isPlaced = placedCardIds.has(card.id);
            const isAssignedToSelected = selectedSlot?.cardId === card.id;
            return (
              <div
                key={card.id}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData('text/x-fut16-card-id', card.id);
                  event.dataTransfer.effectAllowed = 'copy';
                }}
                className={`group relative flex flex-col overflow-hidden rounded-lg border bg-[#0b0f14] transition-colors ${
                  isAssignedToSelected
                    ? 'border-[#eab308]'
                    : 'border-[#242d3b] hover:border-[#475569]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onAssignCardToSelectedSlot(card.id)}
                  title={`Place ${card.name} into ${selectedSlot?.label ?? 'selected slot'}`}
                  className="flex flex-col items-center p-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#eab308]"
                >
                  <div className="flex h-24 w-full items-center justify-center overflow-hidden rounded bg-[#131922]/70 p-1">
                    <img
                      src={card.dataUrl}
                      alt={card.name}
                      draggable={false}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <span className="mt-1.5 w-full truncate text-[11px] font-medium text-[#f8fafc]">
                    {card.name}
                  </span>
                </button>

                {isPlaced && (
                  <span className="pointer-events-none absolute top-1.5 left-1.5 rounded bg-[#0b0f14]/90 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#eab308] border border-[#eab308]/40">
                    On Pitch
                  </span>
                )}

                <button
                  type="button"
                  aria-label={`Remove ${card.name} from library`}
                  onClick={() => onDeleteCard(card.id)}
                  className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded bg-[#0b0f14]/90 text-[11px] text-[#94a3b8] opacity-80 transition-opacity hover:bg-red-950 hover:text-red-200 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
