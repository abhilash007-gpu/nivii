import { useState } from 'react';
import { Globe, Menu, X, Download } from 'lucide-react';
import { NiviiLogoMark } from './NiviiArtwork';
import { RoutePath, WEB_APP_URL } from '../data/siteConfig';

interface NavbarProps {
  currentRoute: RoutePath;
  onNavigate: (route: RoutePath, hashId?: string) => void;
  onPrimaryDownload: () => void;
}

export function Navbar({ currentRoute, onNavigate, onPrimaryDownload }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = (route?: RoutePath) =>
    `text-[14.5px] font-medium transition-colors ${
      route && currentRoute === route
        ? 'text-[#1a1615] font-semibold'
        : 'text-[#453f3d] hover:text-[#1a1615]'
    }`;

  return (
    <header className="sticky top-3 z-40 mx-auto max-w-[1080px] px-4">
      <nav
        aria-label="Primary navigation"
        className="nav-pill-shadow flex items-center justify-between rounded-full bg-white/92 px-5 py-2.5 backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2 text-left focus:outline-none"
        >
          <NiviiLogoMark size={26} />
          <span className="font-editorial text-[24px] font-bold leading-none text-[#1a1615]">
            nivii
          </span>
        </button>

        {/* Desktop Links matching ellieplanner.com */}
        <div className="hidden items-center gap-7 md:flex">
          <button
            type="button"
            onClick={() => onNavigate('/features')}
            className={navLinkClass('/features')}
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/pricing')}
            className={navLinkClass('/pricing')}
          >
            Pricing
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/', 'downloads')}
            className="text-[14.5px] font-medium text-[#453f3d] transition-colors hover:text-[#1a1615]"
          >
            Downloads
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/about')}
            className={navLinkClass('/about')}
          >
            About
          </button>
        </div>

        {/* Right Actions matching Log in + Pill CTA */}
        <div className="hidden items-center gap-4 md:flex">
          <button
            type="button"
            onClick={() => onNavigate('/method')}
            className="text-[14.5px] font-medium text-[#453f3d] transition-colors hover:text-[#1a1615]"
          >
            Method
          </button>
          <a
            href={WEB_APP_URL}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d6cfc4] bg-white px-3.5 py-2 text-[13.5px] font-medium text-[#1a1615] transition hover:border-[#1a1615]"
          >
            <Globe className="h-3.5 w-3.5 text-[#640ff5]" />
            Open Web App
          </a>
          <button
            type="button"
            onClick={onPrimaryDownload}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0d0d0d] px-4 py-2 text-[14px] font-semibold text-white transition hover:bg-[#2a2725] active:scale-[0.98]"
          >
            <Download className="h-3.5 w-3.5" />
            Download Nivii
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="rounded-full p-2 text-[#1a1615] hover:bg-[#f4f1ee] md:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="nav-pill-shadow mt-2 flex flex-col gap-2 rounded-3xl bg-white p-5 md:hidden">
          <button
            type="button"
            onClick={() => {
              onNavigate('/features');
              setMobileMenuOpen(false);
            }}
            className="rounded-xl px-3 py-2 text-left text-[15px] font-medium text-[#1a1615] hover:bg-[#f4f1ee]"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('/method');
              setMobileMenuOpen(false);
            }}
            className="rounded-xl px-3 py-2 text-left text-[15px] font-medium text-[#1a1615] hover:bg-[#f4f1ee]"
          >
            The Nivii Method
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('/pricing');
              setMobileMenuOpen(false);
            }}
            className="rounded-xl px-3 py-2 text-left text-[15px] font-medium text-[#1a1615] hover:bg-[#f4f1ee]"
          >
            Pricing
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('/', 'downloads');
              setMobileMenuOpen(false);
            }}
            className="rounded-xl px-3 py-2 text-left text-[15px] font-medium text-[#1a1615] hover:bg-[#f4f1ee]"
          >
            Downloads (Windows & Android)
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('/about');
              setMobileMenuOpen(false);
            }}
            className="rounded-xl px-3 py-2 text-left text-[15px] font-medium text-[#1a1615] hover:bg-[#f4f1ee]"
          >
            About
          </button>
          <a
            href={WEB_APP_URL}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-full border border-[#d6cfc4] bg-white px-4 py-2.5 text-[14.5px] font-semibold text-[#1a1615]"
          >
            <Globe className="h-4 w-4 text-[#640ff5]" />
            Open Web App (Browser)
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onPrimaryDownload();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0d0d0d] px-4 py-2.5 text-[14.5px] font-semibold text-white"
          >
            <Download className="h-4 w-4" />
            Download Nivii
          </button>
        </div>
      )}
    </header>
  );
}
