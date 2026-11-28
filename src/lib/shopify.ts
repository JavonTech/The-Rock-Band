import type { MerchCategory, MerchItem, ShopifyConfig } from '../types';

interface ShopifyGraphQLResponse<T> {
  data?: T;
  errors?: { message: string }[];
}

function normalizeDomain(domain: string): string {
  return domain
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
}

async function shopifyFetch<T>(
  config: ShopifyConfig,
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  const domain = normalizeDomain(config.storeDomain);
  if (!domain || !config.storefrontAccessToken) {
    throw new Error('Shopify store domain and Storefront access token are required.');
  }

  const endpoint = `https://${domain}/api/2024-10/graphql.json`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': config.storefrontAccessToken.trim(),
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`Shopify API returned HTTP ${res.status}`);
  }

  const json = (await res.json()) as ShopifyGraphQLResponse<T>;
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join('; '));
  }
  if (!json.data) {
    throw new Error('Empty response from Shopify Storefront API.');
  }
  return json.data;
}

function mapProductType(productType: string): MerchCategory {
  const lower = productType.toLowerCase();
  if (lower.includes('vinyl') || lower.includes('record') || lower.includes('music') || lower.includes('cd')) {
    return 'Vinyl & Audio';
  }
  if (lower.includes('poster') || lower.includes('print') || lower.includes('pin') || lower.includes('tote')) {
    return 'Prints & Objects';
  }
  return 'Apparel';
}

export async function testShopifyConnection(
  config: ShopifyConfig
): Promise<{ shopName: string; productCount: number }> {
  const query = `
    query TestShop {
      shop {
        name
      }
      products(first: 10) {
        edges {
          node {
            id
          }
        }
      }
    }
  `;
  const data = await shopifyFetch<{
    shop: { name: string };
    products: { edges: { node: { id: string } }[] };
  }>(config, query);

  return {
    shopName: data.shop.name,
    productCount: data.products.edges.length,
  };
}

export async function fetchShopifyProducts(config: ShopifyConfig): Promise<MerchItem[]> {
  const query = `
    query StorefrontProducts {
      products(first: 12) {
        edges {
          node {
            id
            title
            description
            productType
            availableForSale
            featuredImage {
              url
            }
            variants(first: 10) {
              edges {
                node {
                  id
                  title
                  availableForSale
                  price {
                    amount
                    currencyCode
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  interface RawProduct {
    id: string;
    title: string;
    description: string;
    productType: string;
    availableForSale: boolean;
    featuredImage?: { url: string } | null;
    variants: {
      edges: {
        node: {
          id: string;
          title: string;
          availableForSale: boolean;
          price: { amount: string; currencyCode: string };
        };
      }[];
    };
  }

  const data = await shopifyFetch<{
    products: { edges: { node: RawProduct }[] };
  }>(config, query);

  return data.products.edges.map(({ node }) => {
    const variantsList = node.variants.edges.map((v) => v.node);
    const firstVariant = variantsList[0];
    const variantMap: Record<string, string> = {};
    variantsList.forEach((v) => {
      variantMap[v.title === 'Default Title' ? 'Standard' : v.title] = v.id;
    });

    return {
      id: node.id,
      title: node.title,
      category: mapProductType(node.productType || ''),
      price: firstVariant ? Number(firstVariant.price.amount) : 0,
      currency: firstVariant?.price.currencyCode || config.currencyCode || 'USD',
      description: node.description || 'Official band merchandise shipped directly via Shopify.',
      imageUrl: node.featuredImage?.url || '/src/assets/images/merch_tour_tee_1795870616221.jpg',
      variants: Object.keys(variantMap).length ? Object.keys(variantMap) : ['Standard'],
      inStock: node.availableForSale,
      featured: true,
      badgeText: 'Shopify Live',
      shopifyVariantId: firstVariant?.id || '',
      shopifyVariantMap: variantMap,
    };
  });
}

export async function createShopifyCheckout(
  config: ShopifyConfig,
  lines: { merchandiseId: string; quantity: number }[]
): Promise<{ checkoutUrl: string; cartId: string }> {
  const query = `
    mutation CartCreate($lines: [CartLineInput!]!) {
      cartCreate(input: { lines: $lines }) {
        cart {
          id
          checkoutUrl
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const data = await shopifyFetch<{
    cartCreate: {
      cart: { id: string; checkoutUrl: string } | null;
      userErrors: { field: string[]; message: string }[];
    };
  }>(config, query, { lines });

  if (data.cartCreate.userErrors?.length) {
    throw new Error(data.cartCreate.userErrors.map((e) => e.message).join('; '));
  }
  if (!data.cartCreate.cart?.checkoutUrl) {
    throw new Error('Shopify did not return a checkout URL.');
  }

  return {
    checkoutUrl: data.cartCreate.cart.checkoutUrl,
    cartId: data.cartCreate.cart.id,
  };
}
