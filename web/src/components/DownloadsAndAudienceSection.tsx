import React, { useState } from 'react';
import { Apple, CheckCircle2, Clock, Download, ExternalLink, Globe, Laptop, Smartphone } from 'lucide-react';
import {
  AUDIENCE_TABS,
  DOWNLOAD_TARGETS,
  DownloadTarget,
  RELEASE_TAG,
  WEB_APP_URL,
  triggerDirectDownload,
} from '../data/siteConfig';

interface DownloadsAndAudienceProps {
  onDownloadTriggered: (target: DownloadTarget) => void;
  onJumpToDemo: () => void;
}

export function DownloadsAndAudienceSection({
  onDownloadTriggered,
  onJumpToDemo,
}: DownloadsAndAudienceProps) {
  const [deviceTab, setDeviceTab] = useState<'windows' | 'mac' | 'android' | 'ios' | 'web'>('windows');
  const [activeAudienceId, setActiveAudienceId] = useState<string>(AUDIENCE_TABS[0].id);

  const activeAudience = AUDIENCE_TABS.find((a) => a.id === activeAudienceId) ?? AUDIENCE_TABS[0];

  const handleDownload = (e: React.MouseEvent, target: DownloadTarget) => {
    e.preventDefault();
    if (!target.available) return;
    triggerDirectDownload(target);
    onDownloadTriggered(target);
  };

  return (
    <>
      {/* Works on all your devices / Download Center */}
      <section id="downloads" className="py-20">
        <div className="mx-auto max-w-[1040px] px-6">
          <div className="text-center">
            <h2 className="font-editorial text-[36px] font-bold text-[#1a1615] sm:text-[44px]">
              Works on all your devices
            </h2>
            <p className="mx-auto mt-3 max-w-[580px] text-[16px] text-[#5c5f6b]">
              One calm planner on Windows, Mac, and Android — with iPhone &amp; iPad coming soon. Click any platform below to download Nivii {RELEASE_TAG} directly.
            </p>

            {/* Device Preview Tabs */}
            <div className="mt-7 inline-flex flex-wrap justify-center gap-1 rounded-full border border-[#e6e1d8] bg-[#faf9f5] p-1">
              {[
                { id: 'windows' as const, label: 'Windows' },
                { id: 'mac' as const, label: 'Mac' },
                { id: 'android' as const, label: 'Android' },
                { id: 'ios' as const, label: 'iOS (Soon)' },
                { id: 'web' as const, label: 'Web Browser' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDeviceTab(t.id)}
                  className={`rounded-full px-4 py-1.5 text-[13.5px] font-medium transition ${
                    deviceTab === t.id ? 'bg-[#1a1615] text-white shadow-sm' : 'text-[#453f3d] hover:text-[#1a1615]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2x2 Platform Download Cards */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Windows Card */}
            <div
              className={`card-warm-shadow flex flex-col justify-between rounded-[26px] border p-7 transition ${
                deviceTab === 'windows' ? 'border-[#640ff5] bg-[#fffdf7]' : 'border-[#ece7df] bg-[#fffdf7]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ede7fe] text-[#640ff5]">
                    <Laptop className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#f4f1ee] px-3 py-1 font-mono text-[11.5px] text-[#453f3d]">
                    {RELEASE_TAG} · Windows
                  </span>
                </div>
                <h3 className="font-editorial mt-5 text-[28px] font-bold text-[#1a1615]">
                  {DOWNLOAD_TARGETS.windows.headline}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#5c5f6b]">
                  {DOWNLOAD_TARGETS.windows.subtitle}
                </p>
                <p className="mt-3 text-[12.5px] text-[#757170]">{DOWNLOAD_TARGETS.windows.requirements}</p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={DOWNLOAD_TARGETS.windows.directUrl}
                  download={DOWNLOAD_TARGETS.windows.fileName}
                  onClick={(e) => handleDownload(e, DOWNLOAD_TARGETS.windows)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0d0d0d] px-6 py-3 text-[14.5px] font-semibold text-white transition hover:bg-[#2a2725] active:scale-[0.98]"
                >
                  <Download className="h-4 w-4" /> Download for Windows (.exe)
                </a>
                <a
                  href={DOWNLOAD_TARGETS.windows.fallbackPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#757170] hover:text-[#1a1615]"
                >
                  Release notes <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Mac Card */}
            <div
              className={`card-warm-shadow flex flex-col justify-between rounded-[26px] border p-7 transition ${
                deviceTab === 'mac' ? 'border-[#1a1615] bg-[#fffdf7]' : 'border-[#ece7df] bg-[#fffdf7]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f4f1ee] text-[#1a1615]">
                    <Apple className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#f4f1ee] px-3 py-1 font-mono text-[11.5px] text-[#453f3d]">
                    {RELEASE_TAG} · macOS
                  </span>
                </div>
                <h3 className="font-editorial mt-5 text-[28px] font-bold text-[#1a1615]">
                  {DOWNLOAD_TARGETS.mac.headline}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#5c5f6b]">
                  {DOWNLOAD_TARGETS.mac.subtitle}
                </p>
                <p className="mt-3 text-[12.5px] text-[#757170]">{DOWNLOAD_TARGETS.mac.requirements}</p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={DOWNLOAD_TARGETS.mac.directUrl}
                  download={DOWNLOAD_TARGETS.mac.fileName}
                  onClick={(e) => handleDownload(e, DOWNLOAD_TARGETS.mac)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1a1615] px-6 py-3 text-[14.5px] font-semibold text-white transition hover:bg-[#332e2c] active:scale-[0.98]"
                >
                  <Download className="h-4 w-4" /> Download for Mac (.dmg)
                </a>
                <a
                  href={DOWNLOAD_TARGETS.mac.fallbackPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#757170] hover:text-[#1a1615]"
                >
                  Release notes <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Android Card */}
            <div
              className={`card-warm-shadow flex flex-col justify-between rounded-[26px] border p-7 transition ${
                deviceTab === 'android' ? 'border-[#0a84ff] bg-[#fffdf7]' : 'border-[#ece7df] bg-[#fffdf7]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e3f2fd] text-[#0a84ff]">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#f4f1ee] px-3 py-1 font-mono text-[11.5px] text-[#453f3d]">
                    {RELEASE_TAG} · APK
                  </span>
                </div>
                <h3 className="font-editorial mt-5 text-[28px] font-bold text-[#1a1615]">
                  {DOWNLOAD_TARGETS.android.headline}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#5c5f6b]">
                  {DOWNLOAD_TARGETS.android.subtitle}
                </p>
                <p className="mt-3 text-[12.5px] text-[#757170]">{DOWNLOAD_TARGETS.android.requirements}</p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={DOWNLOAD_TARGETS.android.directUrl}
                  download={DOWNLOAD_TARGETS.android.fileName}
                  onClick={(e) => handleDownload(e, DOWNLOAD_TARGETS.android)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#640ff5] px-6 py-3 text-[14.5px] font-semibold text-white transition hover:bg-[#5208d4] active:scale-[0.98]"
                >
                  <Download className="h-4 w-4" /> Download Android APK (.apk)
                </a>
                <a
                  href={DOWNLOAD_TARGETS.android.fallbackPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#757170] hover:text-[#1a1615]"
                >
                  Release notes <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* iPhone & iPad (iOS) Coming Soon Card */}
            <div
              className={`card-warm-shadow flex flex-col justify-between rounded-[26px] border p-7 transition ${
                deviceTab === 'ios' ? 'border-[#d6cfc4] bg-[#faf9f5]' : 'border-[#ece7df] bg-[#faf9f5]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fde7ae] text-[#1a1615]">
                    <Apple className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fde7ae] px-3 py-1 text-[11.5px] font-semibold text-[#1a1615]">
                    <Clock className="h-3 w-3" /> Coming Soon
                  </span>
                </div>
                <h3 className="font-editorial mt-5 text-[28px] font-bold text-[#1a1615]">
                  {DOWNLOAD_TARGETS.ios.headline}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#5c5f6b]">
                  {DOWNLOAD_TARGETS.ios.subtitle}
                </p>
                <p className="mt-3 text-[12.5px] text-[#757170]">{DOWNLOAD_TARGETS.ios.requirements}</p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-[#d6cfc4] bg-white px-6 py-3 text-[14.5px] font-semibold text-[#757170]"
                >
                  <Clock className="h-4 w-4" /> iOS App Coming Soon
                </button>
                <a
                  href={WEB_APP_URL}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#640ff5] hover:underline"
                >
                  Use Browser Version on Safari →
                </a>
              </div>
            </div>
          </div>

          {/* Highlighted Browser Version Card (Any Device, Stored Locally in Browser) */}
          <div
            className={`card-warm-shadow mt-6 flex flex-col items-start justify-between gap-6 rounded-[26px] border p-7 transition sm:flex-row sm:items-center ${
              deviceTab === 'web'
                ? 'border-[#640ff5] bg-[#f8f5ff]'
                : 'border-[#ece7df] bg-[#faf9f5]'
            }`}
          >
            <div className="max-w-[640px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ede7fe] text-[#640ff5]">
                  <Globe className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-[#ede7fe] px-3 py-0.5 text-[11.5px] font-semibold text-[#640ff5]">
                  Any Device · Zero Install
                </span>
                <span className="rounded-full bg-white px-3 py-0.5 text-[11.5px] font-medium text-[#5c5f6b] border border-[#e6e1d8]">
                  100% Stored Locally in Browser
                </span>
              </div>
              <h3 className="font-editorial mt-3 text-[26px] font-bold text-[#1a1615]">
                Nivii Web App — Use right in your browser
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#5c5f6b]">
                Run the full Nivii workspace on Windows, Mac, Linux, Chromebook, Android, or iPhone/iPad Safari. Every task, list, timebox, and timer saves automatically inside your browser’s local storage with JSON export/import anytime.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <a
                href={WEB_APP_URL}
                className="inline-flex items-center gap-2 rounded-full bg-[#640ff5] px-6 py-3 text-[14.5px] font-semibold text-white shadow-sm transition hover:bg-[#5208d4] active:scale-[0.98]"
              >
                <Globe className="h-4 w-4" /> Open Nivii in Browser →
              </a>
              <button
                type="button"
                onClick={onJumpToDemo}
                className="rounded-full border border-[#d6cfc4] bg-white px-4 py-3 text-[13.5px] font-medium text-[#1a1615] hover:border-[#1a1615]"
              >
                Quick Preview ↑
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Built for how you plan */}
      <section id="audiences" className="py-20">
        <div className="mx-auto max-w-[1000px] px-6">
          <div className="text-center">
            <h2 className="font-editorial text-[34px] font-bold text-[#1a1615] sm:text-[42px]">
              Built for how you plan
            </h2>
            <p className="mx-auto mt-3 max-w-[540px] text-[16px] text-[#5c5f6b]">
              Professionals, students, parents, teachers, and builders all run calmer days in Nivii.
            </p>

            {/* Audience Filter Chips */}
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              {AUDIENCE_TABS.map((tab) => {
                const active = tab.id === activeAudience.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveAudienceId(tab.id)}
                    className={`rounded-full border px-4 py-2 text-[13.5px] font-medium transition ${
                      active
                        ? 'border-[#1a1615] bg-[#1a1615] text-white shadow-sm'
                        : 'border-[#e6e1d8] bg-[#fffdf7] text-[#453f3d] hover:border-[#c8c3bb]'
                    }`}
                  >
                    {tab.emoji} {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Audience Showcase */}
          <div className="card-warm-shadow mt-8 grid grid-cols-1 gap-8 rounded-[28px] border border-[#ece7df] bg-[#fffdf7] p-7 lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-6">
              <p className="text-[12.5px] font-bold uppercase tracking-wider text-[#640ff5]">
                {activeAudience.eyebrow}
              </p>
              <h3 className="font-editorial mt-2 text-[28px] font-bold leading-snug text-[#1a1615]">
                {activeAudience.headline}
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#5c5f6b]">
                {activeAudience.summary}
              </p>

              <div className="mt-6 space-y-3">
                {activeAudience.steps.map((st, idx) => (
                  <div key={st} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fde7ae] text-[12px] font-bold text-[#1a1615]">
                      {idx + 1}
                    </span>
                    <p className="text-[14px] leading-relaxed text-[#453f3d]">{st}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#ece7df] bg-white p-5 lg:col-span-6">
              <div className="mb-3 flex items-center justify-between border-b border-[#f0ece5] pb-2.5">
                <span className="text-[13px] font-bold text-[#1a1615]">Today’s Calm Plan</span>
                <span className="flex items-center gap-1 text-[11.5px] font-medium text-[#2aa876]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Realistic schedule
                </span>
              </div>
              <div className="space-y-2.5">
                {activeAudience.previewTasks.map((pt) => (
                  <div
                    key={pt.title}
                    className="flex items-center justify-between rounded-xl border border-[#ece7df] bg-[#fcfbf8] p-3"
                  >
                    <div>
                      <p className="text-[13.5px] font-semibold text-[#1a1615]">{pt.title}</p>
                      <div className="mt-1 flex items-center gap-2 text-[11.5px] text-[#757170]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: pt.color }}
                        />
                        <span>{pt.tag}</span>
                        <span>· {pt.time}</span>
                      </div>
                    </div>
                    <span className="rounded bg-[#f4f1ee] px-2 py-0.5 font-mono text-[11.5px] text-[#453f3d]">
                      {pt.duration}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
