import React, { useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  ListTodo,
  PlusCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import { NiviiLogoMark } from './NiviiArtwork';

interface DemoTask {
  id: string;
  title: string;
  durationMin: number;
  column: 'brain_dump' | 'day1' | 'day2' | 'day3';
  tag: string;
  tagColor: string;
  time?: string;
  done: boolean;
}

const INITIAL_DEMO_TASKS: DemoTask[] = [
  { id: 'd1', title: 'Reading list for the flight', durationMin: 15, column: 'brain_dump', tag: 'Personal', tagColor: '#2aa876', done: false },
  { id: 'd2', title: 'Book a physio appointment', durationMin: 10, column: 'brain_dump', tag: 'Health', tagColor: '#e2557b', done: false },
  { id: 'd3', title: 'Look at the new office space', durationMin: 30, column: 'brain_dump', tag: 'Admin', tagColor: '#f2994a', done: false },
  { id: 'd4', title: 'Try a referral program', durationMin: 30, column: 'brain_dump', tag: 'Deep Work', tagColor: '#640ff5', done: false },
  { id: 't1', title: 'Write the launch announcement', durationMin: 90, column: 'day1', tag: 'Deep Work', tagColor: '#640ff5', time: '10:00am', done: false },
  { id: 't2', title: 'Send customer follow-ups', durationMin: 30, column: 'day1', tag: 'Admin', tagColor: '#f2994a', time: '1:30pm', done: false },
  { id: 't3', title: 'Prepare investor update', durationMin: 45, column: 'day1', tag: 'Deep Work', tagColor: '#640ff5', time: '2:00pm', done: false },
  { id: 't4', title: 'Clear the support queue', durationMin: 20, column: 'day1', tag: 'Admin', tagColor: '#f2994a', done: false },
  { id: 't5', title: 'Review the launch metrics', durationMin: 60, column: 'day2', tag: 'Deep Work', tagColor: '#640ff5', time: '9:30am', done: false },
  { id: 't6', title: 'Reply to enterprise pilot', durationMin: 30, column: 'day2', tag: 'Admin', tagColor: '#f2994a', done: false },
  { id: 't7', title: 'Order groceries', durationMin: 20, column: 'day2', tag: 'Personal', tagColor: '#2aa876', time: '5:30pm', done: false },
  { id: 't8', title: 'Call Mom', durationMin: 30, column: 'day3', tag: 'Personal', tagColor: '#2aa876', time: '11:30am', done: false },
];

function fmtMin(m: number): string {
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return `${h}:${String(rem).padStart(2, '0')}`;
}

export function InteractivePlannerMockup() {
  const [tasks, setTasks] = useState<DemoTask[]>(INITIAL_DEMO_TASKS);
  const [draftBrain, setDraftBrain] = useState('');
  const [draftToday, setDraftToday] = useState('');
  const [modeTab, setModeTab] = useState<'tasks' | 'calendar'>('tasks');

  const toggleDone = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const addBrainTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draftBrain.trim();
    if (!clean) return;
    setTasks((prev) => [
      {
        id: `b_${Date.now()}`,
        title: clean,
        durationMin: 30,
        column: 'brain_dump',
        tag: 'Personal',
        tagColor: '#640ff5',
        done: false,
      },
      ...prev,
    ]);
    setDraftBrain('');
  };

  const addTodayTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draftToday.trim();
    if (!clean) return;
    setTasks((prev) => [
      {
        id: `t_${Date.now()}`,
        title: clean,
        durationMin: 30,
        column: 'day1',
        tag: 'Deep Work',
        tagColor: '#640ff5',
        done: false,
      },
      ...prev,
    ]);
    setDraftToday('');
  };

  const moveToToday = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, column: 'day1' } : t)));
  };

  const brainTasks = tasks.filter((t) => t.column === 'brain_dump');
  const day1 = tasks.filter((t) => t.column === 'day1');
  const day2 = tasks.filter((t) => t.column === 'day2');
  const day3 = tasks.filter((t) => t.column === 'day3');

  const renderCard = (t: DemoTask, allowMove = false) => (
    <div
      key={t.id}
      className={`group rounded-xl border bg-white p-2.5 text-left transition ${
        t.id === 't1' ? 'border-[#9a7ff8] shadow-sm' : 'border-[#ece8e1] hover:border-[#d6cfc4]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => toggleDone(t.id)}
          aria-label={`Toggle ${t.title}`}
          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
            t.done
              ? 'border-[#2aa876] bg-[#2aa876] text-white'
              : 'border-[#c8c3bb] bg-white hover:border-[#640ff5]'
          }`}
        >
          {t.done && <Check className="h-3 w-3 stroke-[3]" />}
        </button>
        <span
          className={`flex-1 text-[12.5px] leading-snug ${
            t.done ? 'text-[#9c968e] line-through' : 'text-[#1a1615]'
          }`}
        >
          {t.title}
        </span>
        <span className="shrink-0 rounded bg-[#f4f1ee] px-1.5 py-0.5 font-mono text-[10.5px] text-[#757170]">
          {fmtMin(t.durationMin)}
        </span>
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-1 pl-6">
        <div className="flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[10.5px] text-[#757170]">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: t.tagColor }} />
          <span className="truncate">{t.tag}</span>
          {t.time && <span className="shrink-0 text-[#9a938b]">{t.time}</span>}
        </div>
        {allowMove && (
          <button
            type="button"
            onClick={() => moveToToday(t.id)}
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-[#640ff5] opacity-0 transition hover:bg-[#ede7fe] group-hover:opacity-100"
          >
            + Today
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div id="hero-demo" className="mx-auto mt-10 max-w-[1140px]">
      <div className="window-shadow overflow-hidden rounded-[20px] border border-[#e6e1d8] bg-[#fffdf7]">
        {/* macOS / Desktop Window Bar */}
        <div className="flex items-center justify-between border-b border-[#ece7df] bg-[#faf9f5] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>
          <span className="text-[12.5px] font-medium text-[#757170]">Nivii — Interactive Live Preview</span>
          <span className="hidden rounded-full bg-[#ede7fe] px-2.5 py-0.5 text-[11px] font-semibold text-[#640ff5] sm:inline-block">
            Try adding or checking off tasks
          </span>
        </div>

        {/* 3-Panel App Grid matching Nivii Desktop */}
        <div className="grid grid-cols-1 bg-white lg:grid-cols-[240px_1fr_245px]">
          {/* Left Brain Dump Sidebar */}
          <div className="border-b border-[#ece7df] bg-[#fcfbf8] p-3.5 lg:border-b-0 lg:border-r">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <NiviiLogoMark size={18} />
                <span className="font-editorial text-[17px] font-bold text-[#1a1615]">nivii</span>
              </div>
              <div className="flex items-center gap-1 text-[#757170]">
                <ListTodo className="h-3.5 w-3.5" />
                <Clock className="h-3.5 w-3.5" />
              </div>
            </div>

            <div className="mb-2.5 flex items-center justify-between rounded-lg px-1 py-1">
              <span className="flex items-center gap-1.5 text-[14px] font-semibold text-[#1a1615]">
                <span>🧠</span> Brain Dump <ChevronDown className="h-3.5 w-3.5 text-[#757170]" />
              </span>
            </div>

            <form onSubmit={addBrainTask} className="mb-2.5 flex items-center justify-between rounded-xl border border-[#e6e1d8] bg-white px-2.5 py-1.5">
              <div className="flex flex-1 items-center gap-1.5">
                <PlusCircle className="h-3.5 w-3.5 shrink-0 text-[#9c968e]" />
                <input
                  value={draftBrain}
                  onChange={(e) => setDraftBrain(e.target.value)}
                  placeholder="Add to brain dump..."
                  className="w-full bg-transparent text-[12px] text-[#1a1615] placeholder-[#9c968e] focus:outline-none"
                />
              </div>
              <span className="rounded bg-[#f4f1ee] px-1.5 py-0.5 font-mono text-[10px] text-[#757170]">
                {fmtMin(brainTasks.reduce((a, b) => a + b.durationMin, 0))}
              </span>
            </form>

            <div className="space-y-2">{brainTasks.slice(0, 4).map((t) => renderCard(t, true))}</div>
          </div>

          {/* Center Multi-Day Kanban */}
          <div className="p-3.5">
            {/* Top Toolbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#f0ece5] pb-2.5">
              <div className="flex items-center gap-1.5">
                <span className="rounded-md border border-[#e6e1d8] px-2 py-1 text-[11.5px] font-medium text-[#1a1615]">
                  Today
                </span>
                <ChevronLeft className="h-3.5 w-3.5 text-[#757170]" />
                <ChevronRight className="h-3.5 w-3.5 text-[#757170]" />
              </div>
              <div className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-[#757170]" />
                <span className="inline-flex items-center gap-1 rounded-md border border-[#e6e1d8] px-2 py-0.5 text-[11px] text-[#453f3d]">
                  <Filter className="h-3 w-3" /> Filter
                </span>
                <div className="flex rounded-lg bg-[#f4f1ee] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setModeTab('calendar')}
                    className={`rounded-md px-2 py-0.5 ${modeTab === 'calendar' ? 'bg-white font-semibold shadow-sm' : 'text-[#757170]'}`}
                  >
                    Calendar
                  </button>
                  <button
                    type="button"
                    onClick={() => setModeTab('tasks')}
                    className={`rounded-md px-2 py-0.5 ${modeTab === 'tasks' ? 'bg-white font-semibold shadow-sm' : 'text-[#757170]'}`}
                  >
                    Tasks
                  </button>
                </div>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e6e1d8] text-[10px] font-bold text-[#1a1615]">
                  AP
                </span>
              </div>
            </div>

            {modeTab === 'calendar' ? (
              <div className="rounded-xl border border-[#ece8e1] bg-[#faf9f5] p-4 text-left">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="flex items-center gap-2 text-[14px] font-semibold text-[#1a1615]">
                    <Calendar className="h-4 w-4 text-[#640ff5]" /> Weekly Timebox View
                  </h4>
                  <span className="text-[11.5px] text-[#757170]">Oct 1 – Oct 3</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { label: 'Thu Oct 1', list: day1 },
                    { label: 'Fri Oct 2', list: day2 },
                    { label: 'Sat Oct 3', list: day3 },
                  ].map((col) => (
                    <div key={col.label} className="rounded-lg border border-[#e6e1d8] bg-white p-2">
                      <p className="mb-2 text-[11.5px] font-semibold text-[#1a1615]">{col.label}</p>
                      <div className="space-y-1.5">
                        {col.list.map((t) => (
                          <div
                            key={t.id}
                            className="rounded-md bg-[#ede7fe]/70 px-2 py-1 text-[11px] font-medium text-[#3b1c8c]"
                          >
                            {t.time ? `${t.time} · ` : ''}
                            {t.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {/* Col 1: Today */}
                <div>
                  <div className="mb-2 flex items-center justify-between text-[13px]">
                    <span>
                      <strong className="text-[#1a1615]">Thu</strong>{' '}
                      <span className="text-[#9c968e]">Oct 1</span>{' '}
                      <span className="text-[11px] font-semibold text-[#0a84ff]">Today</span>
                    </span>
                    <span className="flex items-center gap-0.5 text-[11px] font-medium text-[#757170]">
                      <Sparkles className="h-3 w-3 text-[#640ff5]" /> Focus
                    </span>
                  </div>
                  <form
                    onSubmit={addTodayTask}
                    className="mb-2 flex items-center justify-between rounded-xl border border-[#ece8e1] bg-white px-2.5 py-1.5"
                  >
                    <input
                      value={draftToday}
                      onChange={(e) => setDraftToday(e.target.value)}
                      placeholder="+ Add a task"
                      className="w-full bg-transparent text-[11.5px] text-[#1a1615] placeholder-[#9c968e] focus:outline-none"
                    />
                    <span className="ml-1 shrink-0 rounded bg-[#f4f1ee] px-1.5 py-0.5 font-mono text-[10px] text-[#757170]">
                      {fmtMin(day1.reduce((a, b) => a + b.durationMin, 0))}
                    </span>
                  </form>
                  <div className="space-y-2">{day1.map((t) => renderCard(t))}</div>
                </div>

                {/* Col 2 */}
                <div>
                  <div className="mb-2 text-[13px]">
                    <strong className="text-[#1a1615]">Fri</strong> <span className="text-[#9c968e]">Oct 2</span>
                  </div>
                  <div className="mb-2 flex items-center justify-between rounded-xl border border-[#ece8e1] bg-[#fcfbf8] px-2.5 py-1.5 text-[11.5px] text-[#9c968e]">
                    <span>+ Add a task</span>
                    <span className="rounded bg-[#f4f1ee] px-1.5 py-0.5 font-mono text-[10px] text-[#757170]">
                      {fmtMin(day2.reduce((a, b) => a + b.durationMin, 0))}
                    </span>
                  </div>
                  <div className="space-y-2">{day2.map((t) => renderCard(t))}</div>
                </div>

                {/* Col 3 */}
                <div>
                  <div className="mb-2 text-[13px]">
                    <strong className="text-[#1a1615]">Sat</strong> <span className="text-[#9c968e]">Oct 3</span>
                  </div>
                  <div className="mb-2 flex items-center justify-between rounded-xl border border-[#ece8e1] bg-[#fcfbf8] px-2.5 py-1.5 text-[11.5px] text-[#9c968e]">
                    <span>+ Add a task</span>
                    <span className="rounded bg-[#f4f1ee] px-1.5 py-0.5 font-mono text-[10px] text-[#757170]">
                      {fmtMin(day3.reduce((a, b) => a + b.durationMin, 0))}
                    </span>
                  </div>
                  <div className="space-y-2">{day3.map((t) => renderCard(t))}</div>
                </div>
              </div>
            )}
          </div>

          {/* Right Timebox Sidebar */}
          <div className="border-t border-[#ece7df] bg-[#fcfbf8] p-3.5 lg:border-l lg:border-t-0">
            <div className="mb-2.5 flex items-center justify-between text-[12px]">
              <span className="flex items-center gap-1.5 font-semibold text-[#1a1615]">
                <Clock className="h-3.5 w-3.5 text-[#757170]" /> Timebox
              </span>
              <span className="rounded border border-[#e6e1d8] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1a1615]">
                &lt; Today &gt;
              </span>
            </div>

            <div className="mb-2 flex items-center justify-center gap-1.5 text-[12px]">
              <span className="font-medium text-[#453f3d]">Thu</span>
              <span className="rounded-md bg-[#640ff5] px-1.5 py-0.5 font-bold text-white">1</span>
            </div>

            <div className="rounded-lg border border-[#ece8e1] bg-white p-2 text-left text-[11px]">
              <div className="mb-1.5 flex items-center gap-2 border-b border-[#f0ece5] pb-1.5 text-[#9c968e]">
                <span className="w-8">All Day</span>
                <span className="rounded bg-[#e8f0fe] px-1.5 py-0.5 text-[10px] font-medium text-[#2459d6]">
                  Sprint Kickoff
                </span>
              </div>

              <div className="space-y-2.5 py-1">
                <div className="flex items-start gap-2">
                  <span className="w-8 text-[10px] text-[#9c968e]">9 AM</span>
                  <div className="h-3 flex-1 border-t border-[#f0ece5]" />
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-8 text-[10px] text-[#9c968e]">10 AM</span>
                  <div className="flex-1 rounded-lg bg-[#640ff5] p-2 text-white shadow-sm">
                    <p className="text-[11px] font-semibold">Write the launch announcement</p>
                    <p className="text-[10px] text-white/80">10:00 – 11:30</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-8 text-[10px] text-[#9c968e]">12 PM</span>
                  <div className="flex-1 rounded-lg border border-[#bfe0f7] bg-[#e3f2fd] p-2 text-[#165985]">
                    <p className="text-[11px] font-semibold">Lunch with Priya</p>
                    <p className="text-[10px]">12:30 – 1:30</p>
                  </div>
                </div>
                <div className="relative flex items-center gap-2">
                  <span className="w-8 text-[10px] text-[#9c968e]">2 PM</span>
                  <div className="h-[1.5px] flex-1 bg-[#ef4444]">
                    <span className="-mt-[3px] block h-2 w-2 rounded-full bg-[#ef4444]" />
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-8 text-[10px] text-[#9c968e]">3 PM</span>
                  <div className="flex-1 rounded-lg border border-[#d6c9fc] bg-[#f3efff] p-1.5 text-[#4319b0]">
                    <p className="text-[11px] font-medium">Send customer follow-ups</p>
                    <p className="text-[10px]">3:00 – 3:30</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
