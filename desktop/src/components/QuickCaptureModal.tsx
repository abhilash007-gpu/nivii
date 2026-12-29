import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Clock, GripHorizontal } from 'lucide-react';
import {
  formatDayHeading,
  formatTimeOfDay,
} from '@/lib/dateUtils';
import { parseQuickCaptureInput } from '@/lib/quickCaptureParser';
import { usePlannerStore } from '@/store/plannerStore';
import { toast } from 'sonner';

interface QuickCaptureModalProps {
  standalone?: boolean;
}

export function QuickCaptureModal({ standalone = false }: QuickCaptureModalProps) {
  const activeModal = usePlannerStore((s) => s.ui.activeModal);
  const labels = usePlannerStore((s) => s.labels);
  const lists = usePlannerStore((s) => s.lists);
  const timeFormat = usePlannerStore((s) => s.userSettings.time_format);
  const defaultEst = usePlannerStore((s) => s.userSettings.default_estimated_time);

  const createTask = usePlannerStore((s) => s.createTask);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);

  const [inputValue, setInputValue] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const isVisible = standalone || activeModal === 'quick_capture';

  useEffect(() => {
    if (isVisible) {
      setTimeout(() => inputRef.current?.focus(), 20);
      const onEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          setInputValue('');
          if (standalone) {
            void window.niviiDesktop?.closeQuickCapture();
          } else {
            setActiveModal(null);
          }
        }
      };
      window.addEventListener('keydown', onEsc);
      return () => window.removeEventListener('keydown', onEsc);
    }
    setInputValue('');
  }, [isVisible, standalone, setActiveModal]);

  // Electron auto-resize when standalone panel expands/contracts
  useEffect(() => {
    if (!standalone || !panelRef.current || !window.niviiDesktop) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const h = Math.ceil(entry.contentRect.height) + 20;
        void window.niviiDesktop?.resizeQuickCapture(Math.max(78, Math.min(460, h)));
      }
    });
    ro.observe(panelRef.current);
    return () => ro.disconnect();
  }, [standalone]);

  useEffect(() => {
    if (!standalone || !window.niviiDesktop) return;
    return window.niviiDesktop.onShortcutTriggered((action) => {
      if (action === 'focus-quick-capture') {
        inputRef.current?.focus();
      }
    });
  }, [standalone]);

  const parsed = useMemo(
    () => parseQuickCaptureInput(inputValue, labels, lists),
    [inputValue, labels, lists]
  );

  // Active #label or @list autocomplete query near cursor/end
  const activeTrigger = useMemo(() => {
    const m = inputValue.match(/(?:^|\s)([#@])([A-Za-z0-9_-]*)$/);
    if (!m) return null;
    return { trigger: m[1] as '#' | '@', query: m[2].toLowerCase() };
  }, [inputValue]);

  const suggestions = useMemo(() => {
    if (!activeTrigger) return [];
    if (activeTrigger.trigger === '#') {
      return Object.values(labels)
        .filter((l) => l.name.toLowerCase().includes(activeTrigger.query))
        .slice(0, 6)
        .map((l) => ({
          id: l.id,
          display: l.name,
          token: `#${l.name.replace(/\s+/g, '')}`,
          color: l.color,
          icon: null as string | null,
        }));
    }
    const allLists = [
      { id: 'brain_dump', title: 'Brain Dump', icon: '🧠' },
      ...Object.values(lists),
    ];
    return allLists
      .filter((l) => l.title.toLowerCase().includes(activeTrigger.query))
      .slice(0, 6)
      .map((l) => ({
        id: l.id,
        display: l.title,
        token: `@${l.title.replace(/\s+/g, '')}`,
        color: null as string | null,
        icon: l.icon,
      }));
  }, [activeTrigger, labels, lists]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [suggestions.length]);

  function applySuggestion(token: string) {
    const updated = inputValue.replace(/([#@][A-Za-z0-9_-]*)$/, `${token} `);
    setInputValue(updated);
    inputRef.current?.focus();
  }

  function closeCapture() {
    setInputValue('');
    if (standalone) {
      void window.niviiDesktop?.closeQuickCapture();
    } else {
      setActiveModal(null);
    }
  }

  function submitCapture() {
    if (!inputValue.trim()) return;
    const finalTitle = parsed.taskDescription || inputValue.trim();
    createTask({
      description: finalTitle,
      date: parsed.date,
      start: parsed.startIso,
      estimated_time: parsed.durationSeconds ?? defaultEst,
      label: parsed.labelId,
      listId: parsed.date ? null : parsed.listId || 'brain_dump',
    });
    if (!standalone) {
      toast.success(`Added "${finalTitle}"`);
    }
    closeCapture();
  }

  function handleWindowDragStart(e: React.MouseEvent) {
    if (!standalone || !window.niviiDesktop) return;
    e.preventDefault();
    const startX = e.screenX;
    const startY = e.screenY;
    const initWinX = window.screenX;
    const initWinY = window.screenY;

    function onMove(ev: MouseEvent) {
      void window.niviiDesktop?.moveQuickCapture({
        x: initWinX + (ev.screenX - startX),
        y: initWinY + (ev.screenY - startY),
      });
    }
    function onUp() {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  if (!isVisible) return null;

  const matchedLabel = parsed.labelId ? labels[parsed.labelId] : null;
  const matchedList =
    parsed.listId === 'brain_dump'
      ? { id: 'brain_dump', title: 'Brain Dump', icon: '🧠' }
      : parsed.listId && lists[parsed.listId]
      ? lists[parsed.listId]
      : null;

  const card = (
    <div
      ref={panelRef}
      className={`w-full max-w-[640px] rounded-2xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-2xl overflow-hidden ${
        standalone ? '' : ''
      }`}
      onClick={(e) => e.stopPropagation()}
      data-testid="quick-capture-panel"
    >
      {standalone && (
        <div
          onMouseDown={handleWindowDragStart}
          className="h-5 flex items-center justify-center cursor-move text-[var(--text-faint)] hover:text-[var(--text-secondary)] border-b border-[var(--border-color)]/50"
          title="Drag Quick Capture"
        >
          <GripHorizontal className="w-4 h-4" />
        </div>
      )}

      {/* Main Input Row */}
      <div className="px-4 py-3.5 flex items-center gap-3">
        <div className="w-4 h-4 rounded-md border-2 border-[var(--text-faint)] shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (suggestions.length > 0) {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((i) => Math.min(i + 1, suggestions.length - 1));
                return;
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((i) => Math.max(i - 1, 0));
                return;
              }
              if ((e.key === 'Tab' || (e.key === 'Enter' && !e.metaKey && !e.ctrlKey)) && suggestions[selectedIndex]) {
                e.preventDefault();
                applySuggestion(suggestions[selectedIndex].token);
                return;
              }
            }
            if (e.key === 'Enter') {
              e.preventDefault();
              submitCapture();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              closeCapture();
            }
          }}
          placeholder="Add a task... Try #work tomorrow 2pm for 45m @Backlog"
          className="flex-1 bg-transparent text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-faint)] outline-none"
        />
        <button
          type="button"
          onClick={submitCapture}
          disabled={!inputValue.trim()}
          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--primary-color)] text-white hover:bg-[var(--primary-color-hover)] disabled:opacity-40 transition-colors"
        >
          Save ↵
        </button>
      </div>

      {/* #label or @list Autocomplete Suggestions */}
      {suggestions.length > 0 && (
        <div className="border-t border-[var(--border-color)] p-2 bg-[var(--suggestions-mention-background)] flex flex-col gap-0.5">
          <div className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
            {activeTrigger?.trigger === '#' ? 'Labels' : 'Lists'}
          </div>
          {suggestions.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                applySuggestion(item.token);
              }}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-left text-[var(--text-primary)] ${
                idx === selectedIndex ? 'bg-[var(--suggestions-mention-focused-background)] font-medium' : ''
              }`}
            >
              {item.color ? (
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              ) : (
                <span>{item.icon}</span>
              )}
              <span>{item.display}</span>
            </button>
          ))}
        </div>
      )}

      {/* Parsed Task Preview Strip */}
      {inputValue.trim() && (
        <div className="border-t border-[var(--border-color)] px-4 py-3 bg-[var(--kanban-background-color)] flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
            <span>{parsed.taskDescription || inputValue.trim()}</span>
          </div>
          {(matchedLabel || parsed.date || matchedList || parsed.durationSeconds) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {matchedLabel && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-color)] bg-[var(--card-background-color)] font-medium">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: matchedLabel.color }} />
                  <span style={{ color: matchedLabel.color }}>{matchedLabel.name}</span>
                </span>
              )}
              {parsed.date && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-color)] bg-[var(--card-background-color)] text-[var(--text-primary)]">
                  <Calendar className="w-3.5 h-3.5 text-[var(--primary-color)]" />
                  <span>{formatDayHeading(parsed.date).monthDay}</span>
                  {parsed.dateHasExplicitTime && parsed.startIso && (
                    <span className="text-[var(--primary-color)] font-semibold">
                      ({formatTimeOfDay(parsed.startIso, timeFormat)})
                    </span>
                  )}
                </span>
              )}
              {matchedList && !parsed.date && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-color)] bg-[var(--card-background-color)] text-[var(--text-primary)]">
                  <span>{matchedList.icon}</span>
                  <span>{matchedList.title}</span>
                </span>
              )}
              {parsed.durationSeconds && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-color)] bg-[var(--card-background-color)] text-[var(--text-primary)]">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>{parsed.durationText}</span>
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (standalone) {
    return (
      <div className="p-2 flex items-start justify-center w-full h-full bg-transparent">
        {card}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] flex items-start justify-center pt-[16vh] px-4"
      onClick={closeCapture}
    >
      {card}
    </div>
  );
}
