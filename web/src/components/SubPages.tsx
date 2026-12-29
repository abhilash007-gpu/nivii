import { useState } from 'react';
import { ArrowLeft, Check, Download, ExternalLink, Mail } from 'lucide-react';
import { NiviiBuddyDoodle } from './NiviiArtwork';
import {
  CREATOR_INFO,
  DOWNLOAD_TARGETS,
  POWER_FEATURES,
  PRICING_CONFIG,
  REPO_URL,
  triggerDirectDownload,
} from '../data/siteConfig';

export function MethodPage({
  onBack,
  onDownload,
}: {
  onBack: () => void;
  onDownload: () => void;
}) {
  return (
    <main className="mx-auto max-w-[820px] px-6 py-16">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#757170] hover:text-[#1a1615]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </button>

      <div className="flex flex-wrap justify-center gap-3">
        <NiviiBuddyDoodle scene="inbox" className="h-20 w-24" />
        <NiviiBuddyDoodle scene="choose" className="h-20 w-24" />
        <NiviiBuddyDoodle scene="timebox" className="h-20 w-24" />
        <NiviiBuddyDoodle scene="rollover" className="h-20 w-24" />
      </div>

      <h1 className="font-editorial mt-4 text-center text-[40px] font-bold leading-tight text-[#1a1615] sm:text-[50px]">
        The psychology of the Nivii method
      </h1>
      <p className="mt-3 text-center text-[17px] text-[#5c5f6b]">
        Based on the <mark className="psychology-highlight font-medium text-[#1a1615]">Zeigarnik effect</mark>
      </p>

      <section className="card-warm-shadow mt-12 rounded-[26px] border border-[#ece7df] bg-[#fffdf7] p-7 sm:p-9">
        <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#640ff5]">
          The Zeigarnik Effect
        </p>
        <h2 className="font-editorial mt-2 text-[28px] font-bold text-[#1a1615]">
          Unfinished tasks stick in your head.
        </h2>
        <p className="mt-3 text-[16px] leading-relaxed text-[#453f3d]">
          In 1927, psychologist <mark className="rounded bg-[#fde7ae] px-1">Bluma Zeigarnik</mark> found that people remember unfinished tasks much better than completed ones. Your brain keeps tiny background reminders running for each open loop. Twenty open reminders, and your head feels overloaded before you have even started.
        </p>
      </section>

      <section className="mt-12 space-y-6">
        <h2 className="font-editorial text-[30px] font-bold text-[#1a1615]">
          Turning those mental reminders off, in four calm steps
        </h2>
        {[
          {
            step: 'STEP 1',
            title: 'Write it down in Brain Dump',
            how: 'Put every loose task into Brain Dump the moment it appears. No dates required.',
            why: 'Research by Masicampo & Baumeister (2011) showed that formulating a concrete external plan quiets intrusive goal reminders right away.',
          },
          {
            step: 'STEP 2',
            title: 'Pick a realistic few for today',
            how: 'Pull only what fits into Today while Nivii adds up the planned minutes live.',
            why: 'The planning fallacy (Buehler, Griffin & Ross, 1994) proves we consistently underestimate task duration—explicit totals keep your day honest.',
          },
          {
            step: 'STEP 3',
            title: 'Give important work a time block',
            how: 'Place key tasks onto open hours in your Timebox panel on Desktop or Android.',
            why: 'Implementation intentions (Gollwitzer, 1999) show that deciding “when and where” dramatically increases follow-through.',
          },
          {
            step: 'STEP 4',
            title: 'Roll with the day cleanly',
            how: 'Shift times or roll unfinished items to Tomorrow in one tap during Daily Shutdown.',
            why: 'Removing guilt reduces procrastination loops and lets you rest cleanly before tomorrow.',
          },
        ].map((item) => (
          <div key={item.step} className="rounded-[22px] border border-[#ece7df] bg-[#faf9f5] p-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#640ff5]">{item.step}</p>
            <h3 className="font-editorial mt-1 text-[24px] font-bold text-[#1a1615]">{item.title}</h3>
            <p className="mt-2 text-[14.5px] text-[#1a1615]">
              <strong>How it works:</strong> {item.how}
            </p>
            <p className="mt-1.5 text-[14px] text-[#5c5f6b]">
              <strong>Why it works:</strong> {item.why}
            </p>
          </div>
        ))}
      </section>

      <div className="mt-12 text-center">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center gap-2 rounded-full bg-[#0d0d0d] px-7 py-3.5 text-[15px] font-semibold text-white"
        >
          <Download className="h-4 w-4" /> Download Nivii
        </button>
      </div>
    </main>
  );
}

export function PricingPage({ onBack, onDownload }: { onBack: () => void; onDownload: () => void }) {
  const [yearly, setYearly] = useState(false);

  return (
    <main className="mx-auto max-w-[880px] px-6 py-16">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#757170] hover:text-[#1a1615]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </button>

      <div className="text-center">
        <h1 className="font-editorial text-[40px] font-bold text-[#1a1615] sm:text-[50px]">
          {PRICING_CONFIG.heroTitle}
        </h1>
        <p className="mx-auto mt-3 max-w-[560px] text-[16px] text-[#5c5f6b]">
          {PRICING_CONFIG.heroSubtitle}
        </p>
      </div>

      {/* Primary Local-First Free Card */}
      <div className="card-warm-shadow mt-10 rounded-[28px] border-2 border-[#640ff5] bg-[#fffdf7] p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-[#640ff5] px-3 py-1 text-[11.5px] font-bold text-white">
              Included now · Open & Local-First
            </span>
            <h2 className="font-editorial mt-3 text-[30px] font-bold text-[#1a1615]">
              Community / Local-First Edition
            </h2>
            <p className="mt-1 text-[15px] text-[#5c5f6b]">
              Full Desktop & Android apps with JSON portability and zero account lock-in.
            </p>
          </div>
          <div className="text-right">
            <p className="font-editorial text-[44px] font-bold text-[#1a1615]">$0</p>
            <p className="text-[12.5px] text-[#757170]">Forever local-first</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-2.5 text-[14px] text-[#453f3d] sm:grid-cols-2">
          {[
            'Unlimited tasks, lists & Brain Dump',
            'Windows, Mac & Android downloads (iOS soon)',
            'Interactive Hourly Timebox & Pomodoro timer',
            'Recurring rules, subtasks & task templates',
            'Daily Planning, Shutdown & Analytics',
            'Private local storage + JSON export/import',
          ].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0 text-[#640ff5]" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 rounded-full bg-[#0d0d0d] px-6 py-3 text-[14.5px] font-semibold text-white"
          >
            <Download className="h-4 w-4" /> Download Windows, Mac &amp; Android Free
          </button>
        </div>
      </div>

      {/* Optional Pricing Template (Editable / Removable in siteConfig.ts) */}
      {PRICING_CONFIG.showOptionalPaidTiers && (
        <div className="mt-8 rounded-[24px] border border-dashed border-[#d6cfc4] bg-[#faf9f5] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#757170]">
                Optional Template Section · Customize or disable in siteConfig.ts
              </p>
              <h3 className="font-editorial mt-1 text-[24px] font-bold text-[#1a1615]">
                Future Cloud Sync / Pro Tier Placeholder
              </h3>
            </div>
            <div className="inline-flex rounded-full bg-white p-1 text-[12px] shadow-sm">
              <button
                type="button"
                onClick={() => setYearly(false)}
                className={`rounded-full px-3 py-1 font-medium ${!yearly ? 'bg-[#1a1615] text-white' : 'text-[#757170]'}`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setYearly(true)}
                className={`rounded-full px-3 py-1 font-medium ${yearly ? 'bg-[#1a1615] text-white' : 'text-[#757170]'}`}
              >
                Yearly
              </button>
            </div>
          </div>
          <p className="mt-3 text-[14.5px] text-[#5c5f6b]">
            Placeholder price: <strong>{yearly ? '$79/yr' : '$9/mo'}</strong> (for optional cross-device cloud sync or your future SaaS add-ons—remove `showOptionalPaidTiers` in `siteConfig.ts` if not needed).
          </p>
        </div>
      )}
    </main>
  );
}

export function AboutPage({ onBack }: { onBack: () => void }) {
  return (
    <main className="mx-auto max-w-[820px] px-6 py-16 text-center">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#757170] hover:text-[#1a1615]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </button>

      <div className="flex items-center justify-center gap-3">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-white bg-[#eddfd0] text-[26px] font-bold text-[#1a1615] shadow-md">
          {CREATOR_INFO.fullName
            .split(' ')
            .map((w) => w[0])
            .join('')}
        </div>
        <NiviiBuddyDoodle scene="wave" className="h-24 w-28" />
      </div>

      <h1 className="font-editorial mt-5 text-[40px] font-bold leading-tight text-[#1a1615] sm:text-[48px]">
        Hi, I’m {CREATOR_INFO.firstName} and I built Nivii
      </h1>
      <p className="mx-auto mt-3 max-w-[520px] text-[16px] text-[#5c5f6b]">
        Edit your bio, photos, videos, and links in <code className="rounded bg-[#f4f1ee] px-1.5 py-0.5 text-[13px]">web/src/data/siteConfig.ts</code>.
      </p>

      <div className="mx-auto mt-10 max-w-[640px] space-y-6 text-left">
        {CREATOR_INFO.shortBio.map((p, idx) => (
          <div key={p} className="rounded-2xl border border-[#ece7df] bg-[#fffdf7] p-6">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#640ff5]">
              Chapter {idx + 1}
            </p>
            <p className="mt-2 text-[15.5px] leading-relaxed text-[#453f3d]">{p}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-10 grid max-w-[640px] grid-cols-1 gap-4 text-left sm:grid-cols-2">
        <a
          href={`mailto:${CREATOR_INFO.email}`}
          className="rounded-2xl border border-[#ece7df] bg-white p-5 transition hover:border-[#1a1615]"
        >
          <p className="flex items-center gap-2 text-[13px] font-semibold text-[#757170]">
            <Mail className="h-4 w-4" /> Email
          </p>
          <p className="mt-1 font-medium text-[#1a1615]">{CREATOR_INFO.email}</p>
        </a>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-2xl border border-[#ece7df] bg-white p-5 transition hover:border-[#1a1615]"
        >
          <p className="flex items-center gap-2 text-[13px] font-semibold text-[#757170]">
            <ExternalLink className="h-4 w-4" /> GitHub
          </p>
          <p className="mt-1 font-medium text-[#1a1615]">{CREATOR_INFO.socialHandle}</p>
        </a>
      </div>
    </main>
  );
}

export function FeaturesPage({ onBack, onDownload }: { onBack: () => void; onDownload: () => void }) {
  return (
    <main className="mx-auto max-w-[920px] px-6 py-16">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#757170] hover:text-[#1a1615]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </button>
      <h1 className="font-editorial text-[40px] font-bold text-[#1a1615]">Everything inside Nivii</h1>
      <p className="mt-2 text-[16px] text-[#5c5f6b]">
        Available on Windows, macOS, and Native Android (iPhone &amp; iPad coming soon).
      </p>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {POWER_FEATURES.map((f) => (
          <div key={f.id} className="rounded-2xl border border-[#ece7df] bg-[#fffdf7] p-5">
            <h2 className="font-bold text-[#1a1615]">{f.title}</h2>
            <p className="mt-1.5 text-[14px] text-[#5c5f6b]">{f.description}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <a
          href={DOWNLOAD_TARGETS.windows.directUrl}
          download={DOWNLOAD_TARGETS.windows.fileName}
          onClick={(e) => {
            e.preventDefault();
            triggerDirectDownload(DOWNLOAD_TARGETS.windows);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#0d0d0d] px-6 py-3 text-[14.5px] font-semibold text-white"
        >
          <Download className="h-4 w-4" /> Download Windows
        </a>
        <a
          href={DOWNLOAD_TARGETS.mac.directUrl}
          download={DOWNLOAD_TARGETS.mac.fileName}
          onClick={(e) => {
            e.preventDefault();
            triggerDirectDownload(DOWNLOAD_TARGETS.mac);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#1a1615] px-6 py-3 text-[14.5px] font-semibold text-white"
        >
          <Download className="h-4 w-4" /> Download Mac (.dmg)
        </a>
        <a
          href={DOWNLOAD_TARGETS.android.directUrl}
          download={DOWNLOAD_TARGETS.android.fileName}
          onClick={(e) => {
            e.preventDefault();
            triggerDirectDownload(DOWNLOAD_TARGETS.android);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-[#640ff5] px-6 py-3 text-[14.5px] font-semibold text-white"
        >
          <Download className="h-4 w-4" /> Download Android APK
        </a>
        <button
          type="button"
          onClick={onDownload}
          className="rounded-full border border-[#d6cfc4] px-5 py-3 text-[14.5px] font-medium text-[#1a1615]"
        >
          All downloads
        </button>
      </div>
    </main>
  );
}

export function LegalPage({ kind, onBack }: { kind: 'privacy' | 'terms'; onBack: () => void }) {
  return (
    <main className="mx-auto max-w-[740px] px-6 py-16">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#757170] hover:text-[#1a1615]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </button>
      <h1 className="font-editorial text-[36px] font-bold text-[#1a1615]">
        {kind === 'privacy' ? 'Privacy Policy (Template)' : 'Terms of Use (Template)'}
      </h1>
      <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[#453f3d]">
        {kind === 'privacy' ? (
          <>
            <p>Nivii stores tasks, notes, and workspace settings locally on your own Windows and Android devices.</p>
            <p>No personal planner contents are sold, shared with advertisers, or transmitted by default.</p>
            <p>Replace this placeholder text inside <code>web/src/components/SubPages.tsx</code> when launching your custom domain.</p>
          </>
        ) : (
          <>
            <p>Nivii is provided as open software under the repository license. You retain 100% ownership of your exported JSON backups.</p>
            <p>Customize these terms as needed before adding commercial plans or third-party integrations.</p>
          </>
        )}
      </div>
    </main>
  );
}
