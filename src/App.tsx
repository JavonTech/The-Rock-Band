import { useState } from 'react';
import { BookingCalendarSection } from './components/BookingCalendarSection';
import { CartDrawer } from './components/CartDrawer';
import { EnquiryChatbot } from './components/EnquiryChatbot';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MerchSection } from './components/MerchSection';
import { Navbar } from './components/Navbar';
import { SocialSection } from './components/SocialSection';
import { TeamCms } from './components/TeamCms';
import { BandDataProvider } from './context/BandDataContext';

function BandAppShell() {
  const [activeView, setActiveView] = useState<'site' | 'cms'>('site');

  const navigateToSection = (sectionId: string) => {
    setActiveView('site');
    requestAnimationFrame(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4F5] flex flex-col">
      <Navbar
        activeView={activeView}
        onNavigateSection={navigateToSection}
        onOpenCms={() => {
          setActiveView('cms');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {activeView === 'cms' ? (
        <TeamCms
          onExitCms={() => {
            setActiveView('site');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : (
        <main className="flex-1">
          <HeroSection
            onBookShowClick={() => navigateToSection('booking')}
            onShopMerchClick={() => navigateToSection('merch')}
          />
          <BookingCalendarSection />
          <MerchSection />
          <SocialSection />
        </main>
      )}

      <Footer
        onNavigateSection={navigateToSection}
        onOpenCms={() => {
          setActiveView('cms');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      <CartDrawer />
      {activeView === 'site' && <EnquiryChatbot />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BandDataProvider>
        <BandAppShell />
      </BandDataProvider>
    </ErrorBoundary>
  );
}
