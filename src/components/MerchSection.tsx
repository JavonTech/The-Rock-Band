import { useMemo, useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import type { MerchCategory, MerchItem } from '../types';
import { SafeImage } from './SafeImage';

const CATEGORIES: ('All' | MerchCategory)[] = [
  'All',
  'Vinyl & Audio',
  'Apparel',
  'Prints & Objects',
];

export function MerchSection() {
  const { merch, shopifyConfig, shopifyLoading, shopifyError, addToCart } = useBandData();
  const [selectedCategory, setSelectedCategory] = useState<'All' | MerchCategory>('All');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [detailItem, setDetailItem] = useState<MerchItem | null>(null);

  const filteredMerch = useMemo(() => {
    if (selectedCategory === 'All') return merch;
    return merch.filter((m) => m.category === selectedCategory);
  }, [merch, selectedCategory]);

  const getVariant = (item: MerchItem) =>
    selectedVariants[item.id] ?? item.variants[0] ?? 'Standard';

  const setVariant = (itemId: string, variant: string) =>
    setSelectedVariants((prev) => ({ ...prev, [itemId]: variant }));

  return (
    <section id="merch" className="scroll-mt-20 border-b border-zinc-800/90 bg-[#0B0B0D] py-16 lg:py-20">
      <div className="max-w-[1280px] mx-auto px-6 space-y-10">
        {/* Header & Category Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              {shopifyConfig.enabled && shopifyConfig.storeDomain
                ? `Shopify Storefront · ${shopifyConfig.storeDomain}`
                : 'Official Band Storefront · Shopify Ready'}
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F4F4F5]"
              style={{ textWrap: 'balance' }}
            >
              Tour Merchandise &amp; Vinyl
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Limited-run 180g vinyl pressings, heavyweight tour fleece, and hand-pulled prints.
              Free domestic shipping on orders over $100.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter merchandise by category"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#141418] border border-zinc-800 self-start"
          >
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-[#E11D48] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {shopifyError && (
          <div className="border border-amber-800/60 bg-amber-950/20 px-4 py-3 text-xs text-amber-200">
            Shopify sync notice ({shopifyError}) — showing cached catalog items.
          </div>
        )}

        {shopifyLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="border border-zinc-800 bg-[#121216] p-4 space-y-4 animate-pulse"
              >
                <div className="aspect-[4/3] bg-zinc-900" />
                <div className="h-4 w-1/3 bg-zinc-800" />
                <div className="h-5 w-3/4 bg-zinc-800" />
              </div>
            ))}
          </div>
        ) : filteredMerch.length === 0 ? (
          <div className="border border-zinc-800 bg-[#121216] p-10 text-center space-y-2">
            <p className="text-base font-medium text-zinc-200">
              No merchandise items in {selectedCategory}
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="text-xs text-[#E11D48] hover:underline cursor-pointer"
            >
              Show all items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMerch.map((item) => {
              const activeVariant = getVariant(item);
              return (
                <article
                  key={item.id}
                  className="border border-zinc-800 bg-[#121216] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setDetailItem(item)}
                      className="w-full block aspect-[4/3] overflow-hidden bg-[#16161B] border-b border-zinc-800 cursor-pointer text-left"
                    >
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                        fallbackLabel={item.title}
                      />
                    </button>

                    <div className="p-5 space-y-3">
                      <p className="text-xs text-zinc-400">
                        <span className="uppercase tracking-wider">{item.category}</span>
                        {item.badgeText && (
                          <>
                            <span className="mx-1.5 text-zinc-600" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-zinc-300">{item.badgeText}</span>
                          </>
                        )}
                      </p>

                      <div className="flex items-start justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => setDetailItem(item)}
                          className="text-left text-base font-semibold text-[#F4F4F5] hover:text-white leading-snug cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <span className="font-mono text-[15px] font-medium text-[#F4F4F5] tabular-nums shrink-0">
                          ${item.price.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-1 space-y-3">
                    {item.variants.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.variants.map((variant) => (
                          <button
                            key={variant}
                            type="button"
                            onClick={() => setVariant(item.id, variant)}
                            className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                              activeVariant === variant
                                ? 'border-[#E11D48] bg-[#1E1217] text-white'
                                : 'border-zinc-800 bg-[#16161B] text-zinc-400 hover:text-white'
                            }`}
                          >
                            {variant}
                          </button>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!item.inStock}
                      onClick={() => addToCart(item, activeVariant)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#18181E] border border-zinc-700 text-[#F4F4F5] hover:bg-[#E11D48] hover:border-[#E11D48] hover:text-white disabled:opacity-45 disabled:hover:bg-[#18181E] transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.inStock ? 'Add to Bag' : 'Sold Out'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={detailItem.title}
        >
          <div className="max-w-3xl w-full border border-zinc-800 bg-[#121216] grid grid-cols-1 md:grid-cols-2 overflow-hidden">
            <div className="aspect-[4/3] md:aspect-auto bg-[#16161B] border-b md:border-b-0 md:border-r border-zinc-800">
              <SafeImage
                src={detailItem.imageUrl}
                alt={detailItem.title}
                className="w-full h-full object-cover"
                fallbackLabel={detailItem.title}
              />
            </div>

            <div className="p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-xs uppercase tracking-wider text-zinc-400">
                    {detailItem.category}
                    {detailItem.badgeText ? ` · ${detailItem.badgeText}` : ''}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDetailItem(null)}
                    aria-label="Close product details"
                    className="p-1.5 text-zinc-400 hover:text-white border border-zinc-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-xl font-bold text-[#F4F4F5]">{detailItem.title}</h3>
                <p className="font-mono text-lg font-medium text-white tabular-nums">
                  ${detailItem.price.toFixed(2)} {detailItem.currency}
                </p>
                <p className="text-sm text-zinc-300 leading-relaxed">{detailItem.description}</p>
              </div>

              <div className="space-y-4 pt-4 border-t border-zinc-800">
                <div className="space-y-2">
                  <span className="text-xs text-zinc-400 block">Select Option</span>
                  <div className="flex flex-wrap gap-2">
                    {detailItem.variants.map((variant) => {
                      const active = getVariant(detailItem) === variant;
                      return (
                        <button
                          key={variant}
                          type="button"
                          onClick={() => setVariant(detailItem.id, variant)}
                          className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#E11D48] bg-[#1E1217] text-white'
                              : 'border-zinc-800 bg-[#18181D] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {variant}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!detailItem.inStock}
                  onClick={() => {
                    addToCart(detailItem, getVariant(detailItem));
                    setDetailItem(null);
                  }}
                  className="w-full py-3 px-5 text-sm font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {detailItem.inStock ? 'Add to Shopping Bag' : 'Out of Stock'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
