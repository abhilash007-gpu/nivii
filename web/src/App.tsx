import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Download, Globe, X } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { InteractivePlannerMockup } from './components/InteractivePlannerMockup';
import { FourStepsSection, WalkthroughSection } from './components/FourStepsSection';
import { PowerFeaturesSection } from './components/PowerFeaturesSection';
import { DownloadsAndAudienceSection } from './components/DownloadsAndAudienceSection';
import { CreatorAndBottomCta, TestimonialsSection } from './components/TestimonialsCreatorSection';
import { AboutPage, FeaturesPage, LegalPage, MethodPage, PricingPage } from './components/SubPages';
import { Footer } from './components/Footer';
import {
  DOWNLOAD_TARGETS,
  DownloadTarget,
  RoutePath,
  WEB_APP_URL,
  detectPreferredPlatform,
  triggerDirectDownload,
} from './data/siteConfig';

function parseHashRoute(): RoutePath {
  if (typeof window === 'undefined') return '/';
  const raw = window.location.hash.replace(/^#/, '');
  if (raw === '/method' || raw === '/pricing' || raw === '/about' || raw === '/features' || raw === '/privacy' || raw === '/terms') {
    return raw;
  }
  return '/';
}

export function App() {
  const [route, setRoute] = useState<RoutePath>(parseHashRoute);
  const [downloadBanner, setDownloadBanner] = useState<DownloadTarget | null>(null);

  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (nextRoute: RoutePath, hashId?: string) => {
    setRoute(nextRoute);
    if (nextRoute === '/') {
      if (window.location.hash && window.location.hash.startsWith('#/')) {
        window.history.replaceState(null, '', '#');
      }
      if (hashId) {
        setTimeout(() => {
          document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      window.location.hash = nextRoute;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrimaryDownload = () => {
    const preferred = detectPreferredPlatform();
    const target = DOWNLOAD_TARGETS[preferred];
    if (!target.available) {
      navigate('/', 'downloads');
      setDownloadBanner(target);
      return;
    }
    triggerDirectDownload(target);
    setDownloadBanner(target);
  };

  return (
    <div className="min-h-screen bg-white text-[#1a1615]">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        onPrimaryDownload={handlePrimaryDownload}
      />

      {/* Instant Download Confirmation Toast */}
      {downloadBanner && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-[360px] rounded-2xl border border-[#e6e1d8] bg-[#1a1615] p-4 text-white shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#4ade80]" />
              <div>
                <p className="text-[14px] font-semibold">
                  {downloadBanner.available
                    ? `Starting download: ${downloadBanner.fileName}`
                    : 'Nivii for iPhone & iPad is coming soon'}
                </p>
                <p className="mt-1 text-[12px] text-white/75">
                  Available now on{' '}
                  <a
                    href={DOWNLOAD_TARGETS.windows.directUrl}
                    download={DOWNLOAD_TARGETS.windows.fileName}
                    className="underline"
                  >
                    Windows (.exe)
                  </a>
                  ,{' '}
                  <a
                    href={DOWNLOAD_TARGETS.mac.directUrl}
                    download={DOWNLOAD_TARGETS.mac.fileName}
                    className="underline"
                  >
                    Mac (.dmg)
                  </a>
                  , and{' '}
                  <a
                    href={DOWNLOAD_TARGETS.android.directUrl}
                    download={DOWNLOAD_TARGETS.android.fileName}
                    className="underline"
                  >
                    Android (.apk)
                  </a>
                  .
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close notification"
              onClick={() => setDownloadBanner(null)}
              className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {route === '/' && (
        <main>
          {/* HERO SECTION */}
          <section className="hero-botanical-glow pb-20 pt-14 sm:pt-20">
            <div className="mx-auto max-w-[1080px] px-6 text-center">
              <h1 className="font-editorial mx-auto max-w-[780px] text-[44px] font-bold leading-[1.08] text-[#1a1615] sm:text-[62px]">
                A daily planner for{' '}
                <span className="block">
                  <em className="font-semibold italic">“I have so much to do”</em> people
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-[540px] text-[17.5px] leading-relaxed text-[#453f3d]">
                Your to-do list and calendar, side by side, with a simple method{' '}
                <button
                  type="button"
                  onClick={() => navigate('/method')}
                  className="psychology-highlight inline-flex items-center gap-1 font-medium text-[#1a1615] transition hover:bg-[#fbd97b]"
                >
                  backed by psychology <ArrowRight className="h-3.5 w-3.5" />
                </button>{' '}
                for getting it all out of your head.
              </p>

              {/* Primary Direct Download & Browser App Buttons */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePrimaryDownload}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0d0d0d] px-7 py-3.5 text-[15.5px] font-semibold text-white shadow-md transition hover:bg-[#2a2725] active:scale-[0.98]"
                >
                  <Download className="h-4 w-4" /> Download Nivii
                </button>
                <a
                  href={WEB_APP_URL}
                  className="inline-flex items-center gap-2 rounded-full border border-[#640ff5]/30 bg-[#ede7fe]/60 px-6 py-3.5 text-[15px] font-semibold text-[#4c0ac2] transition hover:bg-[#ede7fe]"
                >
                  <Globe className="h-4 w-4" /> Use in Browser
                </a>
                <a
                  href={DOWNLOAD_TARGETS.mac.directUrl}
                  download={DOWNLOAD_TARGETS.mac.fileName}
                  onClick={(e) => {
                    e.preventDefault();
                    triggerDirectDownload(DOWNLOAD_TARGETS.mac);
                    setDownloadBanner(DOWNLOAD_TARGETS.mac);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d6cfc4] bg-white px-5 py-3 text-[14.5px] font-medium text-[#1a1615] transition hover:border-[#1a1615]"
                >
                  Mac (.dmg)
                </a>
                <a
                  href={DOWNLOAD_TARGETS.android.directUrl}
                  download={DOWNLOAD_TARGETS.android.fileName}
                  onClick={(e) => {
                    e.preventDefault();
                    triggerDirectDownload(DOWNLOAD_TARGETS.android);
                    setDownloadBanner(DOWNLOAD_TARGETS.android);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d6cfc4] bg-white px-5 py-3 text-[14.5px] font-medium text-[#1a1615] transition hover:border-[#1a1615]"
                >
                  Android APK
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/', 'downloads')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#fde7ae] px-4 py-2 text-[13px] font-semibold text-[#1a1615] transition hover:bg-[#fbd97b]"
                >
                  iOS Coming Soon
                </button>
              </div>

              {/* Works alongside / Sync badges */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[13px] text-[#757170]">
                <span>Works in any browser (local storage) · Windows, Mac &amp; Android (iOS soon) ·</span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#ece7df] bg-white px-2.5 py-1 text-[12px] font-medium text-[#453f3d]">
                  Google
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#ece7df] bg-white px-2.5 py-1 text-[12px] font-medium text-[#453f3d]">
                  Outlook
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#ece7df] bg-white px-2.5 py-1 text-[12px] font-medium text-[#453f3d]">
                  Apple Calendar
                </span>
              </div>

              {/* Interactive Live Desktop App Frame */}
              <InteractivePlannerMockup />
            </div>
          </section>

          <WalkthroughSection />
          <FourStepsSection />
          <PowerFeaturesSection />
          <DownloadsAndAudienceSection
            onDownloadTriggered={setDownloadBanner}
            onJumpToDemo={() =>
              document.getElementById('hero-demo')?.scrollIntoView({ behavior: 'smooth' })
            }
          />
          <TestimonialsSection />
          <CreatorAndBottomCta
            onNavigate={navigate}
            onPrimaryDownload={handlePrimaryDownload}
          />
        </main>
      )}

      {route === '/method' && (
        <MethodPage onBack={() => navigate('/')} onDownload={handlePrimaryDownload} />
      )}
      {route === '/pricing' && (
        <PricingPage onBack={() => navigate('/')} onDownload={() => navigate('/', 'downloads')} />
      )}
      {route === '/about' && <AboutPage onBack={() => navigate('/')} />}
      {route === '/features' && (
        <FeaturesPage onBack={() => navigate('/')} onDownload={() => navigate('/', 'downloads')} />
      )}
      {(route === '/privacy' || route === '/terms') && (
        <LegalPage kind={route === '/privacy' ? 'privacy' : 'terms'} onBack={() => navigate('/')} />
      )}

      <Footer onNavigate={navigate} />
    </div>
  );
}

export default App;
