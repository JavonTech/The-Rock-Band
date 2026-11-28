import { useBandData } from '../context/BandDataContext';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenCms: () => void;
}

export function Footer({ onNavigateSection, onOpenCms }: FooterProps) {
  const { siteContent } = useBandData();

  return (
    <footer className="border-t border-zinc-800/90 bg-[#09090B] py-12">
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-1.5">
          <p className="font-display text-xl font-bold tracking-tight text-[#F4F4F5]">
            {siteContent.bandName}
          </p>
          <p className="text-xs text-zinc-400">
            Booking &amp; Management: {siteContent.bookingEmail}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-400">
          <button
            type="button"
            onClick={() => onNavigateSection('shows')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Tour Calendar
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('merch')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Merchandise
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('social')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Social Channels
          </button>
          <button
            type="button"
            onClick={onOpenCms}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Team CMS
          </button>
        </div>

        <p className="text-xs text-zinc-500">
          © {new Date().getFullYear()} {siteContent.bandName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
