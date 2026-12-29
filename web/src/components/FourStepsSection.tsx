import React, { useState } from 'react';
import { Calendar, Check, Mic, Play, Plus, RotateCcw, Sparkles, Timer } from 'lucide-react';
import { NiviiBuddyDoodle } from './NiviiArtwork';

export function WalkthroughSection() {
  const [playingStep, setPlayingStep] = useState<number | null>(null);

  const demoSteps = [
    { label: '1. Dump every loose task into Brain Dump', highlight: 'Zero friction capture' },
    { label: '2. Pull only 3–4 realistic tasks onto Today', highlight: 'Realistic estimate totals' },
    { label: '3. Drop deep work onto your hourly Timebox', highlight: 'Alongside calendar events' },
    { label: '4. Start Pomodoro & roll unfinished items seamlessly', highlight: 'Zero end-of-day guilt' },
  ];

  return (
    <section className="py-20">
      <div className="mx-auto max-w-[920px] px-6 text-center">
        <div className="flex justify-center">
          <NiviiBuddyDoodle scene="desk" className="h-24 w-28" />
        </div>
        <h2 className="font-editorial mt-2 text-[34px] font-bold leading-tight text-[#1a1615] sm:text-[42px]">
          How I use the app to plan my day
        </h2>
        <p className="mx-auto mt-3 max-w-[540px] text-[16px] text-[#5c5f6b]">
          Here is an interactive walkthrough showing how Nivii takes you from scattered mental notes to a calm, timeboxed plan.
        </p>

        <div className="card-warm-shadow relative mt-8 overflow-hidden rounded-[24px] border border-[#e6e1d8] bg-[#faf9f5] p-6 sm:p-10">
          {playingStep === null ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="mb-5 grid w-full max-w-[680px] grid-cols-1 gap-3 text-left sm:grid-cols-2">
                {demoSteps.map((s, idx) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setPlayingStep(idx)}
                    className="rounded-2xl border border-[#ece7df] bg-white p-4 transition hover:border-[#640ff5]/40 hover:shadow-sm"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#640ff5]">
                      {s.highlight}
                    </p>
                    <p className="mt-1 text-[14px] font-medium text-[#1a1615]">{s.label}</p>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPlayingStep(0)}
                className="inline-flex items-center gap-2 rounded-full bg-[#0d0d0d] px-6 py-3 text-[15px] font-semibold text-white shadow-md transition hover:scale-[1.02]"
              >
                <Play className="h-4 w-4 fill-current" /> Play interactive tour
              </button>
            </div>
          ) : (
            <div className="text-left">
              <div className="mb-4 flex items-center justify-between">
                <span className="rounded-full bg-[#fde7ae] px-3 py-1 text-[12px] font-semibold text-[#1a1615]">
                  Tour Step {playingStep + 1} of 4 · {demoSteps[playingStep].highlight}
                </span>
                <button
                  type="button"
                  onClick={() => setPlayingStep(null)}
                  className="text-[13px] font-medium text-[#757170] hover:text-[#1a1615]"
                >
                  Close tour
                </button>
              </div>
              <h3 className="font-editorial text-[24px] font-bold text-[#1a1615]">
                {demoSteps[playingStep].label}
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-[#e6e1d8] bg-white p-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-[12px] font-semibold uppercase tracking-wide text-[#757170]">
                    Active View
                  </p>
                  <p className="text-[14.5px] leading-relaxed text-[#453f3d]">
                    {playingStep === 0 &&
                      'Capture natural tasks like "Draft release post tomorrow 10am =1h #Work" and Nivii parses dates, estimates, and labels automatically.'}
                    {playingStep === 1 &&
                      'Your Today column totals planned minutes (e.g., 0:20 / 3:35) so you immediately notice before overbooking your afternoon.'}
                    {playingStep === 2 &&
                      'Click any hour in the Timebox grid or tap a slot on Android to assign concrete start times beside your events.'}
                    {playingStep === 3 &&
                      'Use Pomodoro focus cycles or end-of-day Shutdown: anything left moves cleanly to Tomorrow with zero lost context.'}
                  </p>
                </div>
                <div className="flex flex-col justify-between rounded-xl bg-[#fcfbf8] p-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-lg border border-[#ece7df] bg-white px-3 py-2 text-[13px]">
                      <span className="font-medium text-[#1a1615]">Ship Nivii v1.0.0 release</span>
                      <span className="rounded bg-[#ede7fe] px-2 py-0.5 font-mono text-[11px] text-[#640ff5]">
                        1:30
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-[#ece7df] bg-white px-3 py-2 text-[13px]">
                      <span className="font-medium text-[#1a1615]">Test Android APK install</span>
                      <span className="rounded bg-[#f4f1ee] px-2 py-0.5 font-mono text-[11px] text-[#757170]">
                        0:30
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setPlayingStep((playingStep + 3) % 4)}
                      className="rounded-full border border-[#d6cfc4] px-4 py-1.5 text-[12.5px] font-medium text-[#1a1615]"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlayingStep((playingStep + 1) % 4)}
                      className="rounded-full bg-[#640ff5] px-4 py-1.5 text-[12.5px] font-semibold text-white"
                    >
                      Next step →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function FourStepsSection() {
  const [step2Platform, setStep2Platform] = useState<'desktop' | 'mobile'>('desktop');
  const [step3Platform, setStep3Platform] = useState<'desktop' | 'mobile'>('desktop');
  const [quickDumpItems, setQuickDumpItems] = useState<string[]>([
    'Call the dentist',
    'Finish slide deck =45m',
    'Pick up groceries',
  ]);
  const [quickInput, setQuickInput] = useState('');

  const addDumpItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    setQuickDumpItems((prev) => [quickInput.trim(), ...prev].slice(0, 5));
    setQuickInput('');
  };

  return (
    <section id="steps" className="py-16">
      <div className="mx-auto max-w-[1000px] space-y-24 px-6">
        {/* STEP 1: Brain dump it */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <NiviiBuddyDoodle scene="inbox" className="mb-3 h-24 w-28" />
            <p className="text-[13px] font-bold uppercase tracking-wider text-[#640ff5]">Step 1</p>
            <h2 className="font-editorial mt-1 text-[34px] font-bold text-[#1a1615]">
              Brain dump it
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#453f3d]">
              Capture every task the moment it shows up. No dates, no pressure. It is safely out of your head and waiting when you are ready.
            </p>
            <div className="mt-5 rounded-2xl border border-[#ece7df] bg-[#faf9f5] p-4">
              <p className="text-[13px] font-semibold text-[#1a1615]">Try Brain Dump right here</p>
              <form onSubmit={addDumpItem} className="mt-2 flex gap-2">
                <input
                  value={quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder="Type anything + press Enter..."
                  className="flex-1 rounded-xl border border-[#d6cfc4] bg-white px-3 py-2 text-[13.5px] focus:border-[#640ff5] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0d0d0d] px-3.5 py-2 text-[13px] font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </form>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="card-warm-shadow rounded-[22px] border border-[#ece7df] bg-[#fffdf7] p-5">
              <p className="text-[14px] font-semibold text-[#1a1615]">🧠 Brain dump everything</p>
              <p className="mt-1 text-[13px] text-[#757170]">Type it in a second. Sort it out later.</p>
              <div className="mt-4 space-y-2">
                {quickDumpItems.map((item, i) => (
                  <div
                    key={`${item}-${i}`}
                    className="flex items-center justify-between rounded-xl border border-[#ece7df] bg-white px-3 py-2 text-[13px]"
                  >
                    <span className="text-[#1a1615]">{item}</span>
                    <span className="font-mono text-[11px] text-[#757170]">0:30</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-warm-shadow flex flex-col justify-between rounded-[22px] border border-[#ece7df] bg-[#f4f1ee] p-5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-[#1a1615]">
                  <Mic className="h-3.5 w-3.5 text-[#640ff5]" /> Instant Quick Capture
                </div>
                <p className="mt-3 text-[13px] text-[#453f3d]">
                  Hands full? Use natural language on Desktop or Android Quick Capture:
                </p>
              </div>
              <div className="mt-4 space-y-2 rounded-2xl bg-white p-3.5 text-[12.5px]">
                <p className="text-[#757170]">You typed:</p>
                <p className="rounded-lg bg-[#ede7fe] px-2.5 py-1.5 font-medium text-[#3b1c8c]">
                  "Call the dentist tomorrow =30m #Health"
                </p>
                <p className="flex items-center gap-1 text-[11.5px] font-semibold text-[#2aa876]">
                  <Check className="h-3.5 w-3.5" /> Added to Brain Dump / Tomorrow (0:30)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* STEP 2: Choose what fits today */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="order-2 lg:order-1 lg:col-span-7">
            <div className="card-warm-shadow rounded-[24px] border border-[#ece7df] bg-[#fffdf7] p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="inline-flex rounded-full bg-[#f4f1ee] p-1 text-[12.5px]">
                  <button
                    type="button"
                    onClick={() => setStep2Platform('desktop')}
                    className={`rounded-full px-3.5 py-1 font-medium transition ${
                      step2Platform === 'desktop' ? 'bg-white text-[#1a1615] shadow-sm' : 'text-[#757170]'
                    }`}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep2Platform('mobile')}
                    className={`rounded-full px-3.5 py-1 font-medium transition ${
                      step2Platform === 'mobile' ? 'bg-white text-[#1a1615] shadow-sm' : 'text-[#757170]'
                    }`}
                  >
                    Android
                  </button>
                </div>
                <span className="rounded-md bg-[#f4f1ee] px-2.5 py-1 font-mono text-[11.5px] text-[#453f3d]">
                  0:20 / 2:30 planned
                </span>
              </div>

              {step2Platform === 'desktop' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#ece7df] bg-white p-3">
                    <p className="mb-2 text-[12px] font-semibold text-[#757170]">🧠 Brain Dump</p>
                    <div className="space-y-2 text-[12.5px]">
                      <div className="rounded-lg border border-[#ece7df] p-2">Redesign portfolio footer</div>
                      <div className="rounded-lg border border-[#ece7df] p-2">Research cloud backup options</div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#d6c9fc] bg-[#faf8ff] p-3">
                    <p className="mb-2 text-[12px] font-semibold text-[#1a1615]">
                      Mon <span className="text-[#0a84ff]">Today</span>
                    </p>
                    <div className="space-y-2 text-[12.5px]">
                      <div className="flex justify-between rounded-lg border border-[#ece7df] bg-white p-2">
                        <span>Finalize Q2 roadmap</span>
                        <span className="font-mono text-[11px] text-[#757170]">1:30</span>
                      </div>
                      <div className="flex justify-between rounded-lg border border-[#ece7df] bg-white p-2">
                        <span>Write design spec</span>
                        <span className="font-mono text-[11px] text-[#757170]">1:00</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-[260px] rounded-[26px] border-4 border-[#1a1615] bg-[#fcfbf8] p-3.5 shadow-md">
                  <p className="text-center font-bold text-[#1a1615]">
                    Tue <span className="font-medium text-[#757170]">Dec 29</span>{' '}
                    <span className="text-[11px] text-[#0a84ff]">Today</span>
                  </p>
                  <div className="mt-3 space-y-2 text-[12px]">
                    <div className="flex justify-between rounded-xl border border-[#ece7df] bg-white p-2.5">
                      <span>Finalize Q2 roadmap</span>
                      <span className="font-mono text-[#757170]">1:30</span>
                    </div>
                    <div className="flex justify-between rounded-xl border border-[#ece7df] bg-white p-2.5">
                      <span>30 min afternoon run</span>
                      <span className="font-mono text-[#757170]">0:30</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-5">
            <NiviiBuddyDoodle scene="choose" className="mb-3 h-24 w-28" />
            <p className="text-[13px] font-bold uppercase tracking-wider text-[#640ff5]">Step 2</p>
            <h2 className="font-editorial mt-1 text-[34px] font-bold text-[#1a1615]">
              Choose what fits today
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#453f3d]">
              Pull over only what today can realistically hold. Nivii sums up time estimates live so the rest stays calmly in your Brain Dump, not on your conscience.
            </p>
          </div>
        </div>

        {/* STEP 3: Timebox it beside your calendar */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <NiviiBuddyDoodle scene="timebox" className="mb-3 h-24 w-28" />
            <p className="text-[13px] font-bold uppercase tracking-wider text-[#640ff5]">Step 3</p>
            <h2 className="font-editorial mt-1 text-[34px] font-bold text-[#1a1615]">
              Timebox it beside your calendar
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#453f3d]">
              Your meetings and deep-work blocks live on one vertical schedule. Drop tasks right into open gaps, or work purely from your Kanban list.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-medium text-[#453f3d]">
              <span className="rounded-full border border-[#ece7df] bg-[#faf9f5] px-3 py-1">Google Calendar</span>
              <span className="rounded-full border border-[#ece7df] bg-[#faf9f5] px-3 py-1">Outlook</span>
              <span className="rounded-full border border-[#ece7df] bg-[#faf9f5] px-3 py-1">Apple Calendar</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="card-warm-shadow rounded-[24px] border border-[#ece7df] bg-[#fffdf7] p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="inline-flex rounded-full bg-[#f4f1ee] p-1 text-[12.5px]">
                  <button
                    type="button"
                    onClick={() => setStep3Platform('desktop')}
                    className={`rounded-full px-3.5 py-1 font-medium transition ${
                      step3Platform === 'desktop' ? 'bg-white text-[#1a1615] shadow-sm' : 'text-[#757170]'
                    }`}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep3Platform('mobile')}
                    className={`rounded-full px-3.5 py-1 font-medium transition ${
                      step3Platform === 'mobile' ? 'bg-white text-[#1a1615] shadow-sm' : 'text-[#757170]'
                    }`}
                  >
                    Android
                  </button>
                </div>
                <span className="flex items-center gap-1 text-[12px] text-[#757170]">
                  <Calendar className="h-3.5 w-3.5" /> Hourly Timebox
                </span>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-[#ece7df] bg-white p-4 text-[13px]">
                <div className="flex items-center gap-3">
                  <span className="w-12 text-[11.5px] text-[#9c968e]">9:00 AM</span>
                  <div className="flex-1 rounded-xl border border-[#bfe0f7] bg-[#e3f2fd] px-3 py-2 text-[#165985]">
                    Team Standup · 30m
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-12 text-[11.5px] text-[#9c968e]">10:00 AM</span>
                  <div className="flex-1 rounded-xl bg-[#640ff5] px-3 py-2.5 font-medium text-white">
                    {step3Platform === 'desktop'
                      ? 'Deep Work: Build website & installers (1:30)'
                      : 'Deep Work Block · Tap slot on Android (1:30)'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-12 text-[11.5px] text-[#9c968e]">5:00 PM</span>
                  <div className="flex-1 rounded-xl border border-[#f5d0b5] bg-[#fff0e3] px-3 py-2 text-[#7c3e10]">
                    Evening run & stretch · 30m
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* STEP 4: Roll with the day + 3 Android Phone Cards */}
        <div className="rounded-[28px] border border-[#ece7df] bg-[#faf9f5] p-6 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <NiviiBuddyDoodle scene="rollover" className="mb-3 h-24 w-28" />
              <p className="text-[13px] font-bold uppercase tracking-wider text-[#640ff5]">Step 4</p>
              <h2 className="font-editorial mt-1 text-[34px] font-bold text-[#1a1615]">
                Roll with the day
              </h2>
              <p className="mt-3 text-[16px] leading-relaxed text-[#453f3d]">
                Meeting ran long? Drag a task to a new block or push it to tomorrow. Anything unfinished rolls over cleanly, so nothing gets lost and you stay in control.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#1a1615] shadow-sm">
                <RotateCcw className="h-3.5 w-3.5 text-[#640ff5]" /> One-tap Rollover in Desktop & Android
              </div>
            </div>

            {/* 3 Native Android UI Preview Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
              <div className="rounded-[24px] border-2 border-[#1a1615] bg-white p-3.5 shadow-sm">
                <p className="text-[11px] font-semibold text-[#757170]">⛅ Tasks</p>
                <p className="mt-1 text-[13px] font-bold text-[#1a1615]">Tue Dec 29 Today</p>
                <div className="mt-2.5 space-y-1.5 text-[11px]">
                  <div className="flex justify-between rounded-lg border border-[#ece7df] p-2">
                    <span>Launch notes</span>
                    <span className="font-mono text-[#757170]">1:15</span>
                  </div>
                  <div className="flex justify-between rounded-lg border border-[#ece7df] p-2">
                    <span>Gym session</span>
                    <span className="font-mono text-[#757170]">0:45</span>
                  </div>
                </div>
                <div className="mt-4 rounded-full border border-[#ece7df] bg-[#faf9f5] px-2 py-1 text-center text-[9.5px] font-medium text-[#453f3d]">
                  Tasks · Braindump · Timebox · Settings
                </div>
              </div>

              <div className="rounded-[24px] border-2 border-[#1a1615] bg-white p-3.5 shadow-sm">
                <p className="text-[11px] font-semibold text-[#757170]">🕒 Timebox</p>
                <div className="mt-2 rounded-lg bg-[#fff0e3] p-2 text-[11px] text-[#5e2f0d]">
                  <p className="font-semibold">Write release notes</p>
                  <p className="text-[10px]">3:45pm</p>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#1a1615] px-2.5 py-2 text-white">
                  <span className="font-mono text-[12px] font-bold">24:58</span>
                  <span className="text-[10px] text-[#a78bfa]">Focus</span>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-[24px] border-2 border-[#1a1615] bg-[#1a1615] p-3.5 text-white shadow-sm">
                <div className="flex items-center justify-between text-[11px] text-white/70">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-[#a78bfa]" /> Focus Mode
                  </span>
                  <Timer className="h-3.5 w-3.5" />
                </div>
                <div className="my-4 text-center">
                  <p className="font-mono text-[24px] font-bold">24:58</p>
                  <p className="mt-1 text-[11px] text-white/75">Write the launch announcement</p>
                </div>
                <div className="rounded-full bg-[#640ff5] py-1.5 text-center text-[11px] font-semibold">
                  Focus session active
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
