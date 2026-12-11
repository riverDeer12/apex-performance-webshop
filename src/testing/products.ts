import { Product, Variant } from '../app/core/models';

let next = 0;

// Product for tests; only what a test sets differs from a plain in-stock T-shirt.
export function product(overrides: Partial<Product> = {}, variants: Partial<Variant>[] = [{}]): Product {
  const id = overrides.id ?? `p${++next}`;
  return {
    id,
    name: 'Majica',
    slug: id,
    description: '',
    category: 'Majice',
    price: 25,
    imageIds: [],
    keywords: [],
    relatedProductIds: [],
    gender: 'unisex',
    ...overrides,
    variants: variants.map((v, i) => ({ id: `${id}-v${i}`, size: 'M', color: 'Crna', inStock: true, fewLeft: null, ...v })),
  };
}

// Clears the shop's browser storage between tests.
export function clearShopStorage(): void {
  for (const key of Object.keys(localStorage)) if (key.startsWith('apex-shop-')) localStorage.removeItem(key);
  for (const key of Object.keys(sessionStorage)) if (key.startsWith('apex-shop-')) sessionStorage.removeItem(key);
}
