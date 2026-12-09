import { clientUnitDiscount, discountLabel, formatPrice, variantName } from './models';

describe('models', () => {
  it('names a variant by size and color, whatever it has', () => {
    expect(variantName({ size: 'M', color: 'Crna' })).toBe('M / Crna');
    expect(variantName({ size: null, color: 'Crna' })).toBe('Crna');
    expect(variantName({ size: null, color: null })).toBe('');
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

  it('names the discount of an order', () => {
    expect(discountLabel({ promoCode: 'APEX10', clientDiscountPercent: null })).toBe('Promo kod APEX10');
    expect(discountLabel({ promoCode: null, clientDiscountPercent: 10 })).toBe('Popust za članove 10 %');
    expect(discountLabel({ promoCode: 'APEX10', clientDiscountPercent: 10 })).toBe('Promo kod APEX10 i popust za članove 10 %');
    expect(discountLabel({ promoCode: null, clientDiscountPercent: null })).toBe('Popust');
  });
});
