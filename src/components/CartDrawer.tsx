import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import { createShopifyCheckout } from '../lib/shopify';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    shopifyConfig,
    submitLocalOrder,
  } = useBandData();

  const [checkoutMode, setCheckoutMode] = useState<'bag' | 'form' | 'receipt'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shopifyCheckoutUrl, setShopifyCheckoutUrl] = useState<string | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShippingThreshold = 100;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const canUseShopifyCheckout =
    shopifyConfig.enabled &&
    Boolean(shopifyConfig.storeDomain) &&
    Boolean(shopifyConfig.storefrontAccessToken) &&
    cart.length > 0 &&
    cart.every((item) => Boolean(item.shopifyVariantId));

  const handleShopifyCheckout = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const lines = cart.map((item) => ({
        merchandiseId: item.shopifyVariantId || '',
        quantity: item.quantity,
      }));
      const result = await createShopifyCheckout(shopifyConfig, lines);
      setShopifyCheckoutUrl(result.checkoutUrl);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to start Shopify checkout session.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLocalOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!customerName.trim() || !customerEmail.trim() || shippingAddress.trim().length < 5) {
      setError('Please complete your name, email, and full shipping address.');
      return;
    }

    setSubmitting(true);
    try {
      const orderId = await submitLocalOrder({
        customerName,
        customerEmail,
        shippingAddress,
      });
      setConfirmedOrderId(orderId);
      setCheckoutMode('receipt');
      setCustomerName('');
      setCustomerEmail('');
      setShippingAddress('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not complete order.');
    } finally {
      setSubmitting(false);
    }
  };

  const closeDrawer = () => {
    setCartOpen(false);
    setCheckoutMode('bag');
    setShopifyCheckoutUrl(null);
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div className="w-full max-w-md bg-[#111115] border-l border-zinc-800 h-full flex flex-col justify-between">
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#E11D48]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#F4F4F5]">
              {checkoutMode === 'receipt'
                ? 'Order Confirmed'
                : checkoutMode === 'form'
                ? 'Shipping & Checkout'
                : 'Shopping Bag'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="p-1.5 text-zinc-400 hover:text-white border border-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {checkoutMode === 'receipt' && confirmedOrderId ? (
            <div className="border border-emerald-800/70 bg-emerald-950/20 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Order #{confirmedOrderId} Confirmed</span>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Thank you for supporting Glass Hollow. Your merch order is confirmed and queued for
                dispatch.
              </p>
              <button
                type="button"
                onClick={closeDrawer}
                className="mt-2 px-4 py-2 text-xs font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-sm text-zinc-400">Your shopping bag is currently empty.</p>
              <button
                type="button"
                onClick={closeDrawer}
                className="px-4 py-2 text-xs font-semibold border border-zinc-700 text-zinc-200 hover:text-white cursor-pointer"
              >
                Browse Merch
              </button>
            </div>
          ) : checkoutMode === 'form' ? (
            <form id="local-checkout-form" onSubmit={handleLocalOrderSubmit} className="space-y-4">
              <div className="pb-3 border-b border-zinc-800 flex items-center justify-between text-sm">
                <span className="text-zinc-400">Order Total</span>
                <span className="font-mono font-semibold text-white tabular-nums">
                  ${subtotal.toFixed(2)} USD
                </span>
              </div>

              <label className="block space-y-1">
                <span className="text-xs text-zinc-400">Full Name *</span>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-[#18181D] border border-zinc-800 text-white focus:outline-none focus:border-[#E11D48]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-zinc-400">Email for Receipt *</span>
                <input
                  type="email"
                  required
                  maxLength={140}
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-[#18181D] border border-zinc-800 text-white focus:outline-none focus:border-[#E11D48]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-zinc-400">Shipping Address *</span>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  maxLength={300}
                  placeholder="Street address, city, state/postal code, country"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-[#18181D] border border-zinc-800 text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#E11D48]"
                />
              </label>

              {error && (
                <p className="text-xs text-red-400" role="alert">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={() => setCheckoutMode('bag')}
                className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
              >
                Back to Shopping Bag
              </button>
            </form>
          ) : (
            <>
              {/* Free shipping threshold */}
              <div className="border border-zinc-800 bg-[#16161B] p-3.5 space-y-2">
                <p className="text-xs text-zinc-300 tabular-nums">
                  {remainingForFreeShipping > 0
                    ? `Add $${remainingForFreeShipping.toFixed(2)} more for free domestic shipping`
                    : 'Unlocked free domestic shipping'}
                </p>
                <div className="h-1 bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-[#E11D48] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Cart Items */}
              <div className="divide-y divide-zinc-800/80">
                {cart.map((item) => (
                  <div
                    key={`${item.merchId}-${item.variant}`}
                    className="py-4 flex items-start gap-4"
                  >
                    <div className="w-16 h-16 shrink-0 border border-zinc-800 bg-[#18181D] overflow-hidden">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <h3 className="text-sm font-medium text-[#F4F4F5] truncate">{item.title}</h3>
                      <p className="text-xs text-zinc-400">{item.variant}</p>
                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center border border-zinc-800 bg-[#16161B]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.merchId, item.variant, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.merchId, item.variant, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-zinc-200 tabular-nums">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.merchId, item.variant)}
                            aria-label={`Remove ${item.title}`}
                            className="text-zinc-500 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {shopifyCheckoutUrl && (
                <div className="border border-emerald-800/70 bg-emerald-950/20 p-4 space-y-2">
                  <p className="text-xs text-emerald-300 font-medium">
                    Shopify Cart Ready
                  </p>
                  <a
                    href={shopifyCheckoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white underline underline-offset-4"
                  >
                    <span>Proceed to Shopify Checkout</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {error && (
                <p className="text-xs text-red-400" role="alert">
                  {error}
                </p>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        {cart.length > 0 && checkoutMode !== 'receipt' && (
          <div className="p-6 border-t border-zinc-800 bg-[#0E0E12] space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Subtotal</span>
              <span className="font-mono text-base font-semibold text-white tabular-nums">
                ${subtotal.toFixed(2)} USD
              </span>
            </div>

            {checkoutMode === 'form' ? (
              <button
                type="submit"
                form="local-checkout-form"
                disabled={submitting}
                className="w-full py-3 px-5 text-sm font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Confirming Order...' : 'Place Merch Order'}
              </button>
            ) : canUseShopifyCheckout ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleShopifyCheckout}
                className="w-full py-3 px-5 text-sm font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Creating Shopify Cart...' : 'Checkout via Shopify'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCheckoutMode('form')}
                className="w-full py-3 px-5 text-sm font-semibold bg-[#E11D48] text-white hover:bg-[#BE123C] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
