import { ArrowRight, ExternalLink } from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onBookShowClick: () => void;
  onShopMerchClick: () => void;
}

export function HeroSection({ onBookShowClick, onShopMerchClick }: HeroSectionProps) {
  const { siteContent, shows, merch } = useBandData();

  const liveShows = shows.filter((s) => s.status !== 'blocked' && s.status !== 'canceled');
  const nextShow = liveShows[0];

  return (
    <section id="top" className="border-b border-zinc-800/90 bg-[#0B0B0D]">
      <div className="max-w-[1280px] mx-auto px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left editorial headline block */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-8">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wider uppercase text-zinc-400">
                {siteContent.tagline}
              </p>
              <h1
                className="font-display font-bold uppercase tracking-tight text-[#F4F4F5] leading-[0.98]"
                style={{
                  fontSize: 'clamp(2.75rem, 4.4vw, 4.25rem)',
                  textWrap: 'balance',
                }}
              >
                {siteContent.heroHeadline}
              </h1>
              <p className="text-base text-zinc-300 leading-relaxed max-w-md">
                {siteContent.heroSubheadline}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onBookShowClick}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
                >
                  <span>Book a Live Show</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onShopMerchClick}
                  className="px-5 py-3 text-sm font-medium text-zinc-200 border border-zinc-700 hover:border-zinc-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Shop Tour Merch
                </button>
              </div>

              <div className="pt-5 border-t border-zinc-800/80 flex items-center justify-between gap-4 text-xs text-zinc-400">
                <div className="truncate">
                  <span className="text-zinc-200 font-medium">{siteContent.latestReleaseTitle}</span>
                  <span className="mx-2 text-zinc-600" aria-hidden="true">
                    ·
                  </span>
                  <span>{siteContent.latestReleaseFormat}</span>
                </div>
                <a
                  href={siteContent.latestReleaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-zinc-200 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  <span>Listen</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Right focal 16:9 concert photograph */}
          <div className="lg:col-span-7 relative overflow-hidden border border-zinc-800 bg-[#121215] min-h-[280px] sm:min-h-[380px]">
            <SafeImage
              src={siteContent.heroImageUrl}
              alt={`${siteContent.bandName} performing live on stage`}
              className="w-full h-full lg:h-full object-cover aspect-[16/9]"
              fallbackLabel={siteContent.bandName}
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/80 via-transparent to-transparent pointer-events-none"
              aria-hidden="true"
            />
            {nextShow && (
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-200">
                <span className="font-mono tabular-nums">
                  Next Date: {nextShow.date} · {nextShow.venue} ({nextShow.city})
                </span>
                <span className="text-zinc-400">{nextShow.doorsTime}</span>
              </div>
            )}
          </div>
        </div>

        {/* Full-width 4-column proof / tour summary strip */}
        <div className="mt-10 pt-8 border-t border-zinc-800/80 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-zinc-400">Confirmed Tour Dates</p>
            <p className="mt-1 font-mono text-xl font-medium text-[#F4F4F5] tabular-nums">
              {liveShows.length} Shows
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Next Routing Stop</p>
            <p className="mt-1 text-xl font-semibold text-[#F4F4F5] truncate">
              {nextShow ? nextShow.city : 'Winter Routing Open'}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Official Merch Catalog</p>
            <p className="mt-1 font-mono text-xl font-medium text-[#F4F4F5] tabular-nums">
              {merch.length} Releases
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Direct Venue Booking</p>
            <p className="mt-1 font-mono text-xl font-medium text-[#F4F4F5] tabular-nums">
              24h Response
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
