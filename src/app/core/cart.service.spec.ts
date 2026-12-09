import { TestBed } from '@angular/core/testing';
import { CartService, MaxQuantity } from './cart.service';
import { clearShopStorage } from '../../testing/products';

describe('CartService', () => {
  const tee = { variantId: 'v1', slug: 'majica', name: 'Majica', variantName: 'M / Crna', price: 25, imageId: null };
  const socks = { variantId: 'v2', slug: 'carape', name: 'Čarape', variantName: '39–42', price: 8, imageId: null };

  beforeEach(clearShopStorage);
  afterEach(clearShopStorage);

  const create = () => TestBed.inject(CartService);

  it('adds products and adds up the same variant', () => {
    const cart = create();

    cart.add(tee, 1);
    cart.add(socks, 2);
    cart.add(tee, 2);

    expect(cart.items().map((x) => [x.variantId, x.quantity])).toEqual([['v1', 3], ['v2', 2]]);
    expect(cart.count()).toBe(5);
    expect(cart.subtotal()).toBe(25 * 3 + 8 * 2);
  });

  it('shows what was just added in the drawer', () => {
    const cart = create();
    cart.add(socks, 2);

    expect(cart.drawerOpen()).toBeTrue();
    expect(cart.lastAdded()?.variantId).toBe('v2');
    expect(cart.lastAdded()?.quantity).toBe(2);
  });

  it('never goes over the maximum quantity', () => {
    const cart = create();
    cart.add(tee, MaxQuantity + 5);
    expect(cart.items()[0].quantity).toBe(MaxQuantity);

    cart.add(tee, 1);
    expect(cart.items()[0].quantity).toBe(MaxQuantity);
  });

  it('removes a product when its quantity drops below one', () => {
    const cart = create();
    cart.add(tee, 2);

    cart.setQuantity('v1', 0);

    expect(cart.items()).toEqual([]);
  });

  it('clears the products and the promo code, not the locker', () => {
    const cart = create();
    cart.add(tee, 1);
    cart.promoCode.set('APEX10');
    cart.locker.set({ id: '1', address: 'Ulica 1', postalCode: '10000' });

    cart.clear();

    expect(cart.items()).toEqual([]);
    expect(cart.promoCode()).toBeNull();
    expect(cart.locker()?.id).toBe('1');
  });

  it('keeps the cart, locker and promo code across page loads', () => {
    const cart = create();
    cart.add(tee, 2);
    cart.locker.set({ id: '7', address: 'Ulica 7', postalCode: '21000' });
    cart.promoCode.set('APEX10');
    TestBed.flushEffects();

    TestBed.resetTestingModule();
    const reloaded = TestBed.inject(CartService);

    expect(reloaded.items()[0].quantity).toBe(2);
    expect(reloaded.locker()?.postalCode).toBe('21000');
    expect(reloaded.promoCode()).toBe('APEX10');
  });

  it('starts empty when the saved cart cannot be read', () => {
    localStorage.setItem('apex-shop-cart', '{broken');
    expect(create().items()).toEqual([]);
  });
});
