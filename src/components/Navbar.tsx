import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useBandData } from '../context/BandDataContext';

interface NavbarProps {
  activeView: 'site' | 'cms';
  onNavigateSection: (sectionId: string) => void;
  onOpenCms: () => void;
}

export function Navbar({ activeView, onNavigateSection, onOpenCms }: NavbarProps) {
  const { siteContent, cart, setCartOpen } = useBandData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0D]/95 backdrop-blur-md border-b border-zinc-800/90">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('top')}
          className="font-display text-2xl font-bold tracking-tight text-[#F4F4F5] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {siteContent.bandName}
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          <button
            type="button"
            onClick={() => handleNavClick('shows')}
            className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-zinc-500 cursor-pointer"
          >
            Shows
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('booking')}
            className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-zinc-500 cursor-pointer"
          >
            Book
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('merch')}
            className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-zinc-500 cursor-pointer"
          >
            Merch
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('social')}
            className="hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-zinc-500 cursor-pointer"
          >
            Social
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenCms();
            }}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b cursor-pointer ${
              activeView === 'cms'
                ? 'text-[#F4F4F5] border-[#E11D48]'
                : 'hover:text-[#F4F4F5] border-transparent hover:border-zinc-500'
            }`}
          >
            Team CMS
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping bag with ${totalItems} items`}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide bg-[#E11D48] text-white hover:bg-[#BE123C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Bag ({totalItems})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-zinc-300 hover:text-white border border-zinc-800 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-[#0E0E12] px-6 py-4 flex flex-col gap-3 text-sm font-medium text-zinc-300">
          <button
            type="button"
            onClick={() => handleNavClick('shows')}
            className="text-left py-2 hover:text-white cursor-pointer"
          >
            Shows
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('booking')}
            className="text-left py-2 hover:text-white cursor-pointer"
          >
            Book the Band
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('merch')}
            className="text-left py-2 hover:text-white cursor-pointer"
          >
            Merch Store
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('social')}
            className="text-left py-2 hover:text-white cursor-pointer"
          >
            Social &amp; Band
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenCms();
            }}
            className="text-left py-2 text-[#E11D48] hover:text-white cursor-pointer"
          >
            Team CMS
          </button>
        </div>
      )}
    </header>
  );
}
