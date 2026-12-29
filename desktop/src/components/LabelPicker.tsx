import { useState } from 'react';
import { ArrowLeft, Check, Plus } from 'lucide-react';
import { usePlannerStore } from '@/store/plannerStore';

const LABEL_COLOR_PRESETS = [
  '#5B5CE2',
  '#58a9ff',
  '#2AA876',
  '#F2994A',
  '#E2557B',
  '#FF5865',
  '#ae58ff',
  '#8E8E93',
];

interface LabelPickerProps {
  selectedLabelId: string | null;
  onSelect: (labelId: string | null) => void;
  onClose: () => void;
}

export function LabelPicker({ selectedLabelId, onSelect, onClose }: LabelPickerProps) {
  const labels = usePlannerStore((s) => s.labels);
  const createLabel = usePlannerStore((s) => s.createLabel);

  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(LABEL_COLOR_PRESETS[0]);

  const sorted = Object.values(labels)
    .filter((l) => l.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  const trimmedName = newName.trim();
  const duplicate =
    trimmedName.length > 0 &&
    Object.values(labels).some((l) => l.name.toLowerCase() === trimmedName.toLowerCase());

  function handleCreate() {
    if (!trimmedName || duplicate) return;
    const created = createLabel(trimmedName, newColor);
    onSelect(created.id);
    onClose();
  }

  if (creating) {
    return (
      <div
        className="w-60 rounded-xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-xl text-sm z-50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5 border-b border-[var(--border-color)] px-2.5 py-2">
          <button
            type="button"
            onClick={() => setCreating(false)}
            className="p-1 rounded-md text-[var(--text-secondary)] hover:bg-[var(--option-hover-background-color)]"
            aria-label="Back to labels"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <span className="font-medium text-[var(--text-primary)]">New label</span>
        </div>
        <div className="p-3 flex flex-col gap-3">
          <div>
            <input
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreate();
                if (e.key === 'Escape') setCreating(false);
              }}
              placeholder="Label name"
              className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]"
            />
            {duplicate && (
              <p className="mt-1 text-xs text-red-500">You already have this label.</p>
            )}
          </div>
          <div className="flex items-center justify-between gap-1">
            {LABEL_COLOR_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                onClick={() => setNewColor(c)}
                className={`w-4.5 h-4.5 rounded-full transition-transform ${
                  newColor.toLowerCase() === c.toLowerCase()
                    ? 'ring-2 ring-offset-2 ring-[var(--text-primary)] scale-110'
                    : ''
                }`}
                style={{ backgroundColor: c, width: 18, height: 18 }}
              />
            ))}
            <label
              title="Custom color"
              className="relative w-[18px] h-[18px] rounded-full cursor-pointer border border-[var(--border-color)]"
              style={{
                background: 'conic-gradient(#FF5865, #FFE148, #56e099, #58a9ff, #ae58ff, #FF5865)',
              }}
            >
              <input
                type="color"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                className="opacity-0 absolute inset-0 cursor-pointer"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="px-2.5 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:bg-[var(--option-hover-background-color)]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!trimmedName || duplicate}
              onClick={handleCreate}
              className="px-3 py-1 rounded-md text-xs font-medium bg-[var(--primary-color)] text-white hover:bg-[var(--primary-color-hover)] disabled:opacity-40"
            >
              Create
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-56 rounded-xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-xl p-1.5 text-xs z-50"
      onClick={(e) => e.stopPropagation()}
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search labels..."
        autoFocus
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose();
        }}
        className="w-full mb-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]"
      />
      <div className="max-h-48 overflow-y-auto flex flex-col gap-0.5">
        {selectedLabelId && (
          <button
            type="button"
            onClick={() => {
              onSelect(null);
              onClose();
            }}
            className="flex items-center justify-between px-2 py-1.5 rounded-md text-left text-[var(--text-secondary)] hover:bg-[var(--option-hover-background-color)]"
          >
            <span>No label</span>
          </button>
        )}
        {sorted.map((lbl) => {
          const isSelected = lbl.id === selectedLabelId;
          return (
            <button
              key={lbl.id}
              type="button"
              onClick={() => {
                onSelect(isSelected ? null : lbl.id);
                onClose();
              }}
              className={`flex items-center justify-between px-2 py-1.5 rounded-md text-left transition-colors hover:bg-[var(--option-hover-background-color)] ${
                isSelected ? 'bg-[var(--option-hover-background-color)] font-medium' : ''
              }`}
            >
              <span className="flex items-center gap-2 truncate text-[var(--text-primary)]">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: lbl.color }} />
                <span className="truncate">{lbl.name}</span>
              </span>
              {isSelected && <Check className="w-3.5 h-3.5 text-[var(--primary-color)] shrink-0" />}
            </button>
          );
        })}
        {sorted.length === 0 && (
          <div className="px-2 py-2 text-[var(--text-faint)] text-center">No matching labels</div>
        )}
      </div>
      <div className="mt-1 pt-1 border-t border-[var(--border-color)]">
        <button
          type="button"
          onClick={() => {
            setNewName(query);
            setCreating(true);
          }}
          className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left font-medium text-[var(--primary-color)] hover:bg-[var(--option-hover-background-color)]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{query.trim() ? `Create "${query.trim()}"` : 'Create new label'}</span>
        </button>
      </div>
    </div>
  );
}
