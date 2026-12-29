import { useState } from 'react';
import { BarChart3, CheckSquare, Command, Layers, Repeat, Sparkles, Tag, Timer } from 'lucide-react';
import { NiviiBuddyDoodle } from './NiviiArtwork';
import { EXTRA_FEATURE_PILLS, POWER_FEATURES } from '../data/siteConfig';

export function PowerFeaturesSection() {
  const [selectedChip, setSelectedChip] = useState<string>('Due dates');
  const [demoSubtasks, setDemoSubtasks] = useState([
    { id: 1, title: 'Review top 5 feature requests', done: true },
    { id: 2, title: 'Package Windows & Android builds', done: false },
    { id: 3, title: 'Publish public GitHub Release', done: false },
  ]);

  const iconForFeature = (id: string) => {
    switch (id) {
      case 'analytics':
        return <BarChart3 className="h-4 w-4 text-[#640ff5]" />;
      case 'recurring':
        return <Repeat className="h-4 w-4 text-[#0a84ff]" />;
      case 'labels':
        return <Tag className="h-4 w-4 text-[#2aa876]" />;
      case 'shortcuts':
        return <Command className="h-4 w-4 text-[#1a1615]" />;
      case 'pomodoro':
        return <Timer className="h-4 w-4 text-[#e2557b]" />;
      case 'subtasks':
        return <CheckSquare className="h-4 w-4 text-[#2459d6]" />;
      default:
        return <Layers className="h-4 w-4 text-[#640ff5]" />;
    }
  };

  return (
    <section id="features" className="py-20">
      <div className="mx-auto max-w-[1040px] px-6">
        <div className="mx-auto max-w-[680px] text-center">
          <div className="flex justify-center">
            <NiviiBuddyDoodle scene="settings" className="h-24 w-28" />
          </div>
          <h2 className="font-editorial mt-2 text-[34px] font-bold leading-tight text-[#1a1615] sm:text-[42px]">
            As simple or as powerful as you need
          </h2>
          <p className="mt-3 text-[16px] text-[#5c5f6b]">
            Nivii is calm by default. Turn on extras like Pomodoro, templates, recurring rules, and analytics in Settings only when you want them.
          </p>
        </div>

        {/* 9-Card Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {POWER_FEATURES.map((feat) => (
            <div
              key={feat.id}
              className="card-warm-shadow flex flex-col justify-between rounded-[22px] border border-[#ece7df] bg-[#fffdf7] p-5 transition hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#f4f1ee]">
                    {iconForFeature(feat.id)}
                  </div>
                  {feat.badge && (
                    <span className="rounded-full bg-[#fde7ae] px-2.5 py-0.5 text-[11px] font-semibold text-[#1a1615]">
                      {feat.badge}
                    </span>
                  )}
                </div>
                <h3 className="mt-3.5 text-[17px] font-bold text-[#1a1615]">{feat.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#5c5f6b]">{feat.description}</p>
              </div>

              {/* Mini visual inside key bento cards */}
              {feat.id === 'pomodoro' && (
                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#1a1615] px-3 py-2 text-white">
                  <span className="text-[12px] text-white/80">Write launch post</span>
                  <span className="font-mono text-[13px] font-bold text-[#a78bfa]">24:58</span>
                </div>
              )}
              {feat.id === 'subtasks' && (
                <div className="mt-4 space-y-1.5 rounded-xl border border-[#ece7df] bg-white p-2.5 text-[12px]">
                  {demoSubtasks.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() =>
                        setDemoSubtasks((prev) =>
                          prev.map((x) => (x.id === st.id ? { ...x, done: !x.done } : x)),
                        )
                      }
                      className="flex w-full items-center gap-2 text-left"
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded border ${
                          st.done ? 'border-[#2aa876] bg-[#2aa876]' : 'border-[#c8c3bb]'
                        }`}
                      />
                      <span className={st.done ? 'text-[#9c968e] line-through' : 'text-[#1a1615]'}>
                        {st.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {feat.id === 'analytics' && (
                <div className="mt-4 flex items-end gap-2 rounded-xl border border-[#ece7df] bg-white px-3 py-3">
                  {[35, 65, 50, 88, 72].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-md bg-[#640ff5]/80"
                      style={{ height: `${Math.round(h * 0.45)}px` }}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Clickable Extra Power Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {EXTRA_FEATURE_PILLS.map((pill) => (
            <button
              key={pill}
              type="button"
              onClick={() => setSelectedChip(pill)}
              className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition ${
                selectedChip === pill
                  ? 'border-[#1a1615] bg-[#1a1615] text-white'
                  : 'border-[#e6e1d8] bg-[#faf9f5] text-[#453f3d] hover:border-[#c8c3bb]'
              }`}
            >
              {pill}
            </button>
          ))}
        </div>

        {/* Optional Integrations & AI Companions Section matching ellieplanner.com */}
        <div className="mt-24 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="card-warm-shadow rounded-[26px] border border-[#ece7df] bg-[#fffdf7] p-7">
            <div className="flex items-center justify-between">
              <NiviiBuddyDoodle scene="sync" className="h-20 w-24" />
              <span className="rounded-full bg-[#f4f1ee] px-3 py-1 text-[11px] font-medium text-[#757170]">
                Optional section · Editable in siteConfig.ts
              </span>
            </div>
            <h3 className="font-editorial mt-2 text-[28px] font-bold text-[#1a1615]">
              Works alongside your tools
            </h3>
            <p className="mt-2 text-[15px] text-[#5c5f6b]">
              Export clean portable JSON anytime, pull tasks from Notion or Todoist, or trigger captures via webhooks.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-[13px]">
              {[
                { name: 'Notion sync', desc: 'Keep databases & daily plan aligned' },
                { name: 'Todoist import', desc: 'Bring over inbox lists in one click' },
                { name: 'Slack shortcut', desc: 'Turn threads into Brain Dump cards' },
                { name: 'JSON Portable Backup', desc: '100% open local data ownership' },
              ].map((t) => (
                <div key={t.name} className="rounded-2xl border border-[#ece7df] bg-white p-3.5">
                  <p className="font-semibold text-[#1a1615]">{t.name}</p>
                  <p className="mt-1 text-[12px] text-[#757170]">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card-warm-shadow rounded-[26px] border border-[#ece7df] bg-[#faf9f5] p-7">
            <div className="flex items-center justify-between">
              <NiviiBuddyDoodle scene="agent" className="h-20 w-24" />
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ede7fe] px-3 py-1 text-[11.5px] font-semibold text-[#640ff5]">
                <Sparkles className="h-3 w-3" /> Quick Capture NLP
              </span>
            </div>
            <h3 className="font-editorial mt-2 text-[28px] font-bold text-[#1a1615]">
              Bring your workflow (or AI assistant)
            </h3>
            <p className="mt-2 text-[15px] text-[#5c5f6b]">
              Draft naturally with smart parsing or pair local JSON workflows with ChatGPT and Claude.
            </p>
            <div className="mt-5 space-y-2.5 text-[13px]">
              <div className="rounded-2xl border border-[#ece7df] bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#757170]">ChatGPT / Claude</p>
                <p className="mt-1 text-[#1a1615]">“Plan my Friday around launch tasks =1:30”</p>
                <p className="mt-1 text-[12px] text-[#640ff5]">
                  → Structured into Brain Dump & Today with time estimates
                </p>
              </div>
              <div className="rounded-2xl border border-[#ece7df] bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#757170]">Nivii Rollover</p>
                <p className="mt-1 text-[#1a1615]">“Move unfinished tasks from yesterday to Today”</p>
                <p className="mt-1 text-[12px] text-[#2aa876]">✓ Moved cleanly keeping estimates</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
