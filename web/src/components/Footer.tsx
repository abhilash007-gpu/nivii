import { NiviiLogoMark } from './NiviiArtwork';
import {
  CREATOR_INFO,
  DOWNLOAD_TARGETS,
  REPO_URL,
  RoutePath,
  WEB_APP_URL,
  triggerDirectDownload,
} from '../data/siteConfig';

interface FooterProps {
  onNavigate: (route: RoutePath, hashId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#ece7df] bg-[#fffdf7] py-16 text-[14px] text-[#453f3d]">
      <div className="mx-auto max-w-[1080px] px-6">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6">
          <div className="col-span-2 md:col-span-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2"
            >
              <NiviiLogoMark size={24} />
              <span className="font-editorial text-[22px] font-bold text-[#1a1615]">
                nivii
              </span>
            </button>
            <p className="mt-3 max-w-[230px] text-[13.5px] leading-relaxed text-[#757170]">
              Calm daily planning, Brain Dump & timeboxing — free and local-first.
            </p>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block text-[13px] font-medium text-[#1a1615] underline decoration-[#d6cfc4] underline-offset-4 hover:decoration-[#1a1615]"
            >
              GitHub ({CREATOR_INFO.socialHandle})
            </a>
          </div>

          <div>
            <p className="mb-3 font-semibold text-[#1a1615]">Product</p>
            <ul className="space-y-2">
              <li>
                <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#1a1615]">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/features')} className="hover:text-[#1a1615]">
                  Features
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/pricing')} className="hover:text-[#1a1615]">
                  Pricing
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'downloads')} className="hover:text-[#1a1615]">
                  Releases
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-3 font-semibold text-[#1a1615]">Download</p>
            <ul className="space-y-2">
              <li>
                <a
                  href={DOWNLOAD_TARGETS.windows.directUrl}
                  download={DOWNLOAD_TARGETS.windows.fileName}
                  onClick={(e) => {
                    e.preventDefault();
                    triggerDirectDownload(DOWNLOAD_TARGETS.windows);
                  }}
                  className="hover:text-[#1a1615]"
                >
                  Windows (.exe)
                </a>
              </li>
              <li>
                <a
                  href={DOWNLOAD_TARGETS.mac.directUrl}
                  download={DOWNLOAD_TARGETS.mac.fileName}
                  onClick={(e) => {
                    e.preventDefault();
                    triggerDirectDownload(DOWNLOAD_TARGETS.mac);
                  }}
                  className="hover:text-[#1a1615]"
                >
                  Mac (.dmg)
                </a>
              </li>
              <li>
                <a
                  href={DOWNLOAD_TARGETS.android.directUrl}
                  download={DOWNLOAD_TARGETS.android.fileName}
                  onClick={(e) => {
                    e.preventDefault();
                    triggerDirectDownload(DOWNLOAD_TARGETS.android);
                  }}
                  className="hover:text-[#1a1615]"
                >
                  Android (.apk)
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/', 'downloads')}
                  className="text-[#757170] hover:text-[#1a1615]"
                >
                  iPhone &amp; iPad (Coming soon)
                </button>
              </li>
              <li>
                <a href={WEB_APP_URL} className="font-medium text-[#640ff5] hover:underline">
                  Browser Web App (Any device)
                </a>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'hero-demo')} className="hover:text-[#1a1615]">
                  Interactive Demo
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-3 font-semibold text-[#1a1615]">Method</p>
            <ul className="space-y-2">
              <li>
                <button type="button" onClick={() => onNavigate('/method')} className="hover:text-[#1a1615]">
                  Psychology & Science
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'steps')} className="hover:text-[#1a1615]">
                  4-Step Workflow
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', 'audiences')} className="hover:text-[#1a1615]">
                  Use Cases
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-3 font-semibold text-[#1a1615]">Creator</p>
            <ul className="space-y-2">
              <li>
                <button type="button" onClick={() => onNavigate('/about')} className="hover:text-[#1a1615]">
                  About
                </button>
              </li>
              <li>
                <a href={`mailto:${CREATOR_INFO.email}`} className="hover:text-[#1a1615]">
                  Support
                </a>
              </li>
              <li>
                <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="hover:text-[#1a1615]">
                  Source Code
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#ece7df] pt-6 text-[13px] text-[#757170] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Nivii · Built by {CREATOR_INFO.fullName} (editable in siteConfig.ts)</p>
          <div className="flex gap-5">
            <button type="button" onClick={() => onNavigate('/privacy')} className="hover:text-[#1a1615]">
              Privacy
            </button>
            <button type="button" onClick={() => onNavigate('/terms')} className="hover:text-[#1a1615]">
              Terms
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
