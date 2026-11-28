import { useState } from 'react';
import { ArrowUpRight, Check, ExternalLink } from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import { SafeImage } from './SafeImage';

export function SocialSection() {
  const { siteContent, socialPosts } = useBandData();
  const [followedPlatforms, setFollowedPlatforms] = useState<Record<string, boolean>>({});

  const toggleFollowLocal = (platform: string) => {
    setFollowedPlatforms((prev) => ({ ...prev, [platform]: !prev[platform] }));
  };

  return (
    <section id="social" className="scroll-mt-20 bg-[#0E0E11] py-16 lg:py-20">
      <div className="max-w-[1280px] mx-auto px-6 space-y-16">
        {/* 2-Column Band Story & Studio Portrait */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 border border-zinc-800 bg-[#121216] overflow-hidden min-h-[300px]">
            <SafeImage
              src={siteContent.studioImageUrl}
              alt={`${siteContent.bandName} in the recording studio`}
              className="w-full h-full lg:h-full object-cover aspect-[4/3]"
              fallbackLabel={siteContent.bandName}
            />
          </div>

          <div className="lg:col-span-6 border border-zinc-800 bg-[#121216] p-6 sm:p-8 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                The Band · Ballard Analog Sessions
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F4F4F5]"
                style={{ textWrap: 'balance' }}
              >
                {siteContent.bioHeading}
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {siteContent.bioBody}
              </p>
            </div>

            <div className="pt-6 border-t border-zinc-800 space-y-2">
              <p className="text-base italic text-zinc-200 leading-relaxed">
                {siteContent.pressQuote}
              </p>
              <p className="text-xs font-medium text-zinc-400">— {siteContent.pressSource}</p>
            </div>
          </div>
        </div>

        {/* Follow Official Channels Bar */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Official Channels
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#F4F4F5]">
                Follow Glass Hollow
              </h3>
            </div>
            <p className="text-xs text-zinc-400">
              Subscribe on streaming platforms and follow live routing updates.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {siteContent.socialLinks.map((channel) => {
              const isFollowed = Boolean(followedPlatforms[channel.platform]);
              return (
                <div
                  key={channel.platform}
                  className="border border-zinc-800 bg-[#121216] p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#F4F4F5]">
                        {channel.platform}
                      </span>
                      <span className="font-mono text-xs text-zinc-400 tabular-nums">
                        {channel.followers}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 truncate">{channel.handle}</p>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <a
                      href={channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => toggleFollowLocal(channel.platform)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isFollowed
                          ? 'bg-zinc-800 text-white border border-zinc-600'
                          : 'bg-[#E11D48] text-white hover:bg-[#BE123C]'
                      }`}
                    >
                      {isFollowed ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <span>Follow</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </>
                      )}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Social Media Dispatches Feed */}
        <div className="space-y-6">
          <div className="flex items-end justify-between border-b border-zinc-800 pb-4">
            <h3 className="text-lg font-semibold text-[#F4F4F5]">Recent Social Dispatches</h3>
            <span className="font-mono text-xs text-zinc-400 tabular-nums">
              {socialPosts.length} Updates
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {socialPosts.map((post) => (
              <article
                key={post.id}
                className="border border-zinc-800 bg-[#121216] p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-4 text-xs text-zinc-400">
                    <span>
                      <strong className="text-zinc-200 font-semibold">{post.platform}</strong>
                      <span className="mx-1.5 text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                      <span>{post.handle}</span>
                    </span>
                    <span className="font-mono tabular-nums">{post.postDate}</span>
                  </div>

                  <p className="text-sm text-zinc-200 leading-relaxed">{post.caption}</p>
                </div>

                <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between gap-4">
                  <span className="text-xs text-zinc-400 truncate">
                    {post.mediaLabel || (post.pinned ? 'Pinned Update' : 'Channel Post')}
                  </span>
                  <a
                    href={post.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#F4F4F5] hover:text-[#E11D48] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Open on {post.platform}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
