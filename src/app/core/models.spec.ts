import { anchorPriceLabel, clientUnitDiscount, discountLabel, formatPrice, memberPrice, variantName } from './models';

describe('models', () => {
  it('names a variant by size and color, whatever it has', () => {
    expect(variantName({ size: 'M', color: 'Crna' })).toBe('M / Crna');
    expect(variantName({ size: null, color: 'Crna' })).toBe('Crna');
    expect(variantName({ size: null, color: null })).toBe('');
  });

  it('shows the anchor price with its date when there is one', () => {
    expect(anchorPriceLabel(32, '2.5.2025.')).toBe('Bazna cijena (2.5.2025.): 32,00 €');
    expect(anchorPriceLabel(32, null)).toBe('Bazna cijena: 32,00 €');
  });

  it('formats prices the Croatian way', () => {
    expect(formatPrice(25)).toBe('25,00 €');
    expect(formatPrice(1234.5)).toBe('1.234,50 €');
  });

  it('rounds the client discount to cents and never above the price', () => {
    expect(clientUnitDiscount(10, 25)).toBe(2.5);
    expect(clientUnitDiscount(15, 19.99)).toBe(3);
    expect(clientUnitDiscount(150, 20)).toBe(20);
    expect(clientUnitDiscount(0, 20)).toBe(0);
  });

  it('rounds half a cent up like the API, also where the float is just under it', () => {
    // 19.45 * 10 is 194.49999… as a float; the API's decimal gives 194.5, so 1,95 €.
    expect(clientUnitDiscount(10, 19.45)).toBe(1.95);
    expect(clientUnitDiscount(10, 12.25)).toBe(1.23);
    expect(clientUnitDiscount(10, 1.005)).toBe(0.1);
    expect(memberPrice(10, 19.45)).toBeCloseTo(17.5, 10);
    expect(memberPrice(0, 19.45)).toBe(19.45);
  });

  it('names the discount of an order', () => {
    expect(discountLabel({ promoCode: 'APEX10', clientDiscountPercent: null })).toBe('Promo kod APEX10');
    expect(discountLabel({ promoCode: null, clientDiscountPercent: 10 })).toBe('Popust za članove 10 %');
    expect(discountLabel({ promoCode: 'APEX10', clientDiscountPercent: 10 })).toBe('Promo kod APEX10 i popust za članove 10 %');
    expect(discountLabel({ promoCode: null, clientDiscountPercent: null })).toBe('Popust');
  });
});
