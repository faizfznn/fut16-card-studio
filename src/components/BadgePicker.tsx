import { useRef, useState } from 'react';
import type { BadgePreset } from '../data/fut16Presets';
import { IMAGE_ACCEPT_ATTR, readLocalImageFile } from '../engine/fileUpload';
import type { BadgeSource } from '../schemas/cardSchema';

interface BadgePickerProps {
  id: string;
  label: string;
  value: BadgeSource;
  presets: readonly BadgePreset[];
  onChange: (next: BadgeSource) => void;
}

export function BadgePicker({ id, label, value, presets, onChange }: BadgePickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedPreset =
    value.kind === 'preset' ? presets.find((item) => item.id === value.id) : undefined;
  const previewSrc =
    value.kind === 'upload'
      ? value.dataUrl
      : selectedPreset
        ? selectedPreset.imagePath
        : null;

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    setIsProcessing(true);
    setError(null);
    try {
      const result = await readLocalImageFile(file);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onChange({ kind: 'upload', dataUrl: result.dataUrl });
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-lg border border-[#242d3b] bg-[#0b0f14] p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-[#f8fafc]">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => inputRef.current?.click()}
            className="rounded-md border border-[#242d3b] bg-[#131922] px-2 py-1 text-[11px] font-medium text-[#f8fafc] transition-colors hover:border-[#3b4a62] hover:bg-[#1a2230] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eab308]"
          >
            {isProcessing ? 'Loading...' : 'Upload'}
          </button>
          {value.kind !== 'none' && (
            <button
              type="button"
              onClick={() => onChange({ kind: 'none' })}
              className="rounded-md border border-[#242d3b] bg-[#131922] px-2 py-1 text-[11px] font-medium text-[#94a3b8] transition-colors hover:text-[#f8fafc]"
            >
              Hide
            </button>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT_ATTR}
        onChange={(event) => void handleUpload(event)}
        className="sr-only"
      />

      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#242d3b] bg-[#131922] p-1">
          {previewSrc ? (
            <img
              src={previewSrc}
              alt={`${label} preview`}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <span className="text-[10px] text-[#64748b]">None</span>
          )}
        </div>

        <select
          id={id}
          value={value.kind === 'preset' ? value.id : value.kind === 'upload' ? '__custom__' : '__none__'}
          onChange={(event) => {
            const nextVal = event.target.value;
            if (nextVal === '__none__') {
              onChange({ kind: 'none' });
            } else if (nextVal !== '__custom__') {
              onChange({ kind: 'preset', id: nextVal });
            }
          }}
          className="h-9 w-full min-w-0 rounded-lg border border-[#242d3b] bg-[#131922] px-2.5 text-xs text-[#f8fafc] focus:border-[#eab308] focus:outline-none focus:ring-1 focus:ring-[#eab308]"
        >
          <option value="__none__">No {label}</option>
          {value.kind === 'upload' && (
            <option value="__custom__">Custom Uploaded Image</option>
          )}
          {presets.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-[11px] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
