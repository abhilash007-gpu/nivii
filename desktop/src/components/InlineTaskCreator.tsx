import { useRef, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { parseQuickCaptureInput } from '@/lib/quickCaptureParser';
import { usePlannerStore } from '@/store/plannerStore';

interface InlineTaskCreatorProps {
  containerId: string;
  placeholder?: string;
  compact?: boolean;
  rightSummary?: string;
}

export function InlineTaskCreator({
  containerId,
  placeholder = 'Add a task',
  compact = false,
  rightSummary,
}: InlineTaskCreatorProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const [estimateMins, setEstimateMins] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const createTask = usePlannerStore((s) => s.createTask);
  const defaultEstimatedTime = usePlannerStore((s) => s.userSettings.default_estimated_time);
  const inlineLabelEnabled = usePlannerStore((s) => s.userSettings.inline_label_enabled);
  const labels = usePlannerStore((s) => s.labels);
  const lists = usePlannerStore((s) => s.lists);

  const isDate = /^\d{4}-\d{2}-\d{2}$/.test(containerId);

  function submitTask() {
    const trimmed = value.trim();
    if (!trimmed) {
      setEditing(false);
      return;
    }

    let description = trimmed;
    let parsedLabel: string | null = null;
    let parsedDuration = estimateMins !== null ? estimateMins * 60 : defaultEstimatedTime;
    let parsedStart: string | null = null;

    if (inlineLabelEnabled) {
      const parsed = parseQuickCaptureInput(trimmed, labels, lists);
      if (parsed.taskDescription) {
        description = parsed.taskDescription;
      }
      if (parsed.labelId) parsedLabel = parsed.labelId;
      if (parsed.durationSeconds !== null) parsedDuration = parsed.durationSeconds;
      if (parsed.startIso && isDate) parsedStart = parsed.startIso;
    }

    createTask({
      description,
      date: isDate ? containerId : null,
      listId: isDate ? null : containerId,
      label: parsedLabel,
      estimated_time: parsedDuration,
      start: parsedStart,
    });

    setValue('');
    setEstimateMins(null);
    inputRef.current?.focus();
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className={`w-full flex items-center justify-between nivii-card px-3 ${
          compact ? 'py-2 text-[13px]' : 'py-2.5 text-[13px]'
        } text-[var(--text-faint)] hover:text-[var(--text-primary)] transition-colors text-left`}
        data-testid={`add-task-trigger-${containerId}`}
      >
        <span className="flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-[var(--text-faint)]" strokeWidth={1.75} />
          <span>{placeholder}</span>
        </span>
        {rightSummary && (
          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium tabular-nums bg-[var(--time-estimate-background)] text-[var(--time-estimate-color)]">
            {rightSummary}
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      className="nivii-card p-2.5 border-[var(--primary-color)] ring-2 ring-[var(--primary-color)]/15"
      data-testid={`add-task-editor-${containerId}`}
    >
      <input
        ref={inputRef}
        type="text"
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submitTask();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            setValue('');
            setEditing(false);
          }
        }}
        placeholder="Task name (#label, =30m)..."
        className="w-full bg-transparent text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] outline-none"
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {[15, 30, 60].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setEstimateMins(estimateMins === m ? null : m)}
              className={`px-1.5 py-0.5 rounded text-[11px] font-medium transition-colors ${
                estimateMins === m
                  ? 'bg-[var(--primary-color)] text-white'
                  : 'bg-[var(--time-estimate-background)] text-[var(--time-estimate-color)] hover:opacity-80'
              }`}
            >
              {m >= 60 ? `${m / 60}h` : `${m}m`}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setValue('');
              setEditing(false);
            }}
            className="px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submitTask}
            className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[var(--primary-color)] text-white hover:bg-[var(--primary-color-hover)]"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
