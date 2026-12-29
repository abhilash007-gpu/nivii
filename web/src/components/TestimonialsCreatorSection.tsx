import { ArrowRight, Download, Star } from 'lucide-react';
import { NiviiBuddyDoodle } from './NiviiArtwork';
import {
  CREATOR_INFO,
  RoutePath,
  TESTIMONIALS_ROW_1,
  TESTIMONIALS_ROW_2,
  TestimonialItem,
} from '../data/siteConfig';

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <div className="card-warm-shadow mx-2.5 w-[310px] shrink-0 rounded-[22px] border border-[#ece7df] bg-[#fffdf7] p-5">
      <p className="text-[14.5px] leading-relaxed text-[#1a1615]">
        “{item.quoteBefore}
        <mark className="rounded bg-[#fde7ae] px-1 text-[#1a1615]">{item.highlight}</mark>
        {item.quoteAfter}”
      </p>
      <div className="mt-4 flex items-center gap-3">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-white"
          style={{ backgroundColor: item.color }}
        >
          {item.initials}
        </div>
        <div>
          <p className="text-[13px] font-semibold text-[#1a1615]">{item.author}</p>
          <p className="text-[11.5px] text-[#757170]">{item.role}</p>
        </div>
      </div>
    </div>
  );
}

export function TestimonialsSection() {
  return (
    <section className="overflow-hidden py-20">
      <div className="mx-auto max-w-[920px] px-6 text-center">
        <div className="mb-2 flex justify-center gap-1 text-[#f59e0b]">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} className="h-4 w-4 fill-current" />
          ))}
        </div>
        <h2 className="font-editorial text-[34px] font-bold text-[#1a1615] sm:text-[42px]">
          Why people love Nivii
        </h2>
        <div className="mt-3 flex justify-center">
          <NiviiBuddyDoodle scene="letters" className="h-24 w-28" />
        </div>
      </div>

      {/* Double-row infinite marquee */}
      <div className="marquee-group mt-6 space-y-5">
        <div className="overflow-hidden">
          <div className="animate-marquee-left">
            {[...TESTIMONIALS_ROW_1, ...TESTIMONIALS_ROW_1].map((item, i) => (
              <TestimonialCard key={`r1-${i}`} item={item} />
            ))}
          </div>
        </div>
        <div className="overflow-hidden">
          <div className="animate-marquee-right">
            {[...TESTIMONIALS_ROW_2, ...TESTIMONIALS_ROW_2].map((item, i) => (
              <TestimonialCard key={`r2-${i}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreatorAndBottomCta({
  onNavigate,
  onPrimaryDownload,
}: {
  onNavigate: (route: RoutePath, hashId?: string) => void;
  onPrimaryDownload: () => void;
}) {
  return (
    <>
      {/* Indie Creator Card (Editable via CREATOR_INFO in siteConfig.ts) */}
      <section className="py-20">
        <div className="mx-auto max-w-[780px] px-6">
          <div className="card-warm-shadow rounded-[28px] border border-[#ece7df] bg-[#fffdf7] p-8 sm:p-11">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#e6e1d8] bg-[#eddfd0] text-[22px] font-bold text-[#1a1615]">
                  {CREATOR_INFO.fullName
                    .split(' ')
                    .map((w) => w[0])
                    .join('')}
                </div>
                <div>
                  <h2 className="font-editorial text-[30px] font-bold text-[#1a1615]">
                    Hi, I’m {CREATOR_INFO.firstName}
                  </h2>
                  <p className="text-[13.5px] text-[#757170]">
                    {CREATOR_INFO.fullName} · {CREATOR_INFO.role}
                  </p>
                </div>
              </div>
              <NiviiBuddyDoodle scene="wave" className="h-20 w-24 shrink-0" />
            </div>

            <div className="mt-6 space-y-3.5 text-[15.5px] leading-relaxed text-[#453f3d]">
              {CREATOR_INFO.shortBio.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece7df] pt-5">
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#1a1615] underline decoration-[#d6cfc4] underline-offset-4 hover:decoration-[#1a1615]"
              >
                Why I built Nivii <ArrowRight className="h-4 w-4" />
              </button>

              {CREATOR_INFO.showCompanionAppSlots && (
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  {CREATOR_INFO.companionApps.map((app) => (
                    <a
                      key={app.name}
                      href={app.url}
                      target={app.url.startsWith('http') ? '_blank' : undefined}
                      rel={app.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="rounded-full border border-[#e6e1d8] bg-white px-3 py-1 font-medium text-[#453f3d] hover:border-[#1a1615]"
                    >
                      <span
                        className="mr-1.5 inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: app.accent }}
                      />
                      {app.name}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="hero-botanical-glow py-24 text-center">
        <div className="mx-auto max-w-[720px] px-6">
          <div className="flex justify-center">
            <NiviiBuddyDoodle scene="hammock" className="h-28 w-36" />
          </div>
          <h2 className="font-editorial mt-2 text-[38px] font-bold leading-tight text-[#1a1615] sm:text-[48px]">
            Clear your head. Plan today.
          </h2>
          <p className="mt-3 text-[17px] text-[#5c5f6b]">
            Tomorrow can hold the rest.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onPrimaryDownload}
              className="inline-flex items-center gap-2 rounded-full bg-[#0d0d0d] px-7 py-3.5 text-[15.5px] font-semibold text-white shadow-md transition hover:bg-[#2a2725] active:scale-[0.98]"
            >
              <Download className="h-4 w-4" /> Download Nivii Free
            </button>
          </div>
          <p className="mt-4 text-[13.5px] text-[#757170]">
            Windows (.exe), Mac (.dmg) &amp; Android (.apk) · iPhone &amp; iPad coming soon.
          </p>
        </div>
      </section>
    </>
  );
}
