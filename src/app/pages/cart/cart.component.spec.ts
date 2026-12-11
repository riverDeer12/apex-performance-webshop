import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { CartComponent } from './cart.component';
import { CartService } from '../../core/cart.service';
import { AccountService } from '../../core/account.service';
import { environment } from '../../../environments/environment';
import { clearShopStorage, product } from '../../../testing/products';

describe('CartComponent', () => {
  let fixture: ComponentFixture<CartComponent>;
  let component: CartComponent;
  let cart: CartService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/shop`;
  const settings = { shippingPrice: 3.5, freeShippingFrom: 50, boxNowPartnerId: '1', clientDiscountPercent: 10 };

  const tee = product({ id: 'tee', price: 25 }, [{ id: 'v-tee' }]);
  const socks = product({ id: 'socks', price: 8 }, [{ id: 'v-socks' }]);

  function open(items: { variantId: string; price: number; quantity: number }[], products = [tee, socks],
                shopSettings: typeof settings = settings) {
    localStorage.setItem('apex-shop-cart', JSON.stringify(items.map((x) => ({
      ...x, slug: x.variantId, name: x.variantId, variantName: 'M', imageId: null,
    }))));
    // A locker is chosen, so the BoxNow map (an external script) is not loaded.
    localStorage.setItem('apex-shop-locker', JSON.stringify({ id: '42', address: 'Ulica 1', postalCode: '10000' }));

    fixture = TestBed.createComponent(CartComponent);
    component = fixture.componentInstance;
    cart = TestBed.inject(CartService);

    http.expectOne(`${url}/settings`).flush(shopSettings);
    http.expectOne(`${url}/products`).flush(products);
  }

  beforeEach(() => {
    clearShopStorage();
    TestBed.configureTestingModule({
      imports: [CartComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    clearShopStorage();
  });

  it('updates prices from the shop and marks what is no longer available', () => {
    const soldOut = product({ id: 'sold', price: 30 }, [{ id: 'v-sold', inStock: false }]);
    open([{ variantId: 'v-tee', price: 20, quantity: 1 }, { variantId: 'v-sold', price: 30, quantity: 1 },
      { variantId: 'v-gone', price: 10, quantity: 1 }], [tee, soldOut]);

    expect(cart.items().find((x) => x.variantId === 'v-tee')?.price).toBe(25);
    expect([...component.unavailable()].sort()).toEqual(['v-gone', 'v-sold']);
  });

  it('charges shipping under the free shipping amount', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }]);

    expect(component.shipping()).toBe(3.5);
    expect(component.total()).toBe(28.5);
    expect(component.missingForFree()).toBe(25);
  });

  it('ships for free from the free shipping amount on', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 2 }]);

    expect(component.shipping()).toBe(0);
    expect(component.total()).toBe(50);
    expect(component.missingForFree()).toBe(0);
  });

  it('gives each piece the bigger of the promo code and the client discount', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 2 }, { variantId: 'v-socks', price: 8, quantity: 1 }]);
    TestBed.inject(AccountService).me.set({ name: 'Ana', email: 'a@example.com', isClient: true, clientDiscountPercent: 10 });
    component.promo.set({ code: 'APEX20', discountType: 'Percent', discountValue: 20, discount: 0,
      items: [{ variantId: 'v-tee', unitDiscount: 5 }] });

    // T-shirt: promo 5 € beats the client 2.50 €; socks: only the client 0.80 €.
    expect(component.discountOf(cart.items()[0])).toBe(5);
    expect(component.discountOf(cart.items()[1])).toBe(0.8);
    expect(component.discount()).toBeCloseTo(10.8, 2);
    expect(component.discountName()).toBe('Promo kod APEX20 + Popust za članove 10 %');
  });

  it('counts the free shipping amount after the discount', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 2 }]);
    TestBed.inject(AccountService).me.set({ name: 'Ana', email: 'a@example.com', isClient: true, clientDiscountPercent: 10 });

    expect(component.productsTotal()).toBe(45);
    expect(component.shipping()).toBe(3.5);
  });

  it('applies a promo code in capitals and remembers it', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }]);
    component.promoInput.set(' apex10 ');

    component.applyPromo();

    const check = http.expectOne(`${url}/promo-codes/check`);
    expect(check.request.body).toEqual({ code: 'APEX10', items: [{ variantId: 'v-tee', quantity: 1 }] });
    check.flush({ code: 'APEX10', discountType: 'Percent', discountValue: 10, discount: 2.5,
      items: [{ variantId: 'v-tee', unitDiscount: 2.5 }] });

    expect(cart.promoCode()).toBe('APEX10');
    expect(component.discount()).toBe(2.5);
    expect(component.promoInput()).toBe('');
  });

  it('explains why a promo code does not work', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }]);
    const reject = (status: number, code?: string) => {
      component.promoInput.set('KRIVO');
      component.applyPromo();
      http.expectOne(`${url}/promo-codes/check`)
        .flush({ errors: { generalErrors: code ? [code] : [] } }, { status, statusText: 'Error' });
      return component.promoError();
    };

    expect(reject(400, '1304')).toBe('Kod KRIVO ne postoji ili više ne vrijedi.');
    expect(reject(400, '1305')).toBe('Kod KRIVO ne vrijedi za proizvode u košarici.');
    expect(reject(429)).toContain('Previše pokušaja');
    expect(reject(500)).toContain('ne može provjeriti');
    expect(cart.promoCode()).toBeNull();
  });

  it('lets the customer pay only with a locker, accepted terms and everything available', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }]);

    expect(component.canPay()).toBeFalse();
    component.accepted.set(true);
    expect(component.canPay()).toBeTrue();

    cart.locker.set(null);
    expect(component.canPay()).toBeFalse();
  });

  it('checks the products again when the shop says stock ran out', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }]);
    component.accepted.set(true);

    component.pay();
    expect(component.paying()).toBeTrue();
    http.expectOne(`${url}/checkout`).flush({}, { status: 409, statusText: 'Conflict' });

    expect(component.paying()).toBeFalse();
    expect(component.error()).toContain('zalihi');
    http.expectOne(`${url}/products`).flush([tee, socks]);
  });

  it('removes a promo code that stopped working at checkout', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }]);
    cart.promoCode.set('APEX10');
    component.promo.set({ code: 'APEX10', discountType: 'Percent', discountValue: 10, discount: 2.5,
      items: [{ variantId: 'v-tee', unitDiscount: 2.5 }], checkedFor: 'v-tee' } as any);
    component.accepted.set(true);

    component.pay();
    http.expectOne(`${url}/checkout`).flush({ errors: { generalErrors: ['1304'] } }, { status: 400, statusText: 'Bad Request' });

    expect(cart.promoCode()).toBeNull();
    expect(component.error()).toContain('Promo kod više ne vrijedi');
  });

  it('lets the customer pay once the product that ran out is removed', () => {
    const soldOut = product({ id: 'sold', price: 30 }, [{ id: 'v-sold', inStock: false }]);
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }, { variantId: 'v-sold', price: 30, quantity: 1 }], [tee, soldOut]);
    component.accepted.set(true);
    expect(component.canPay()).toBeFalse();

    cart.remove('v-sold');

    expect(component.canPay()).toBeTrue();
  });

  // A promo code saved in the browser is checked again when the cart opens.
  function recheckSavedPromo(status: number, code?: string): string | null {
    localStorage.setItem('apex-shop-promo', JSON.stringify('APEX10'));
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }]);
    fixture.detectChanges();
    http.expectOne(`${url}/promo-codes/check`)
      .flush({ errors: { generalErrors: code ? [code] : [] } }, { status, statusText: 'Error' });
    return cart.promoCode();
  }

  it('keeps a saved promo code that only could not be checked', () => {
    expect(recheckSavedPromo(503)).toBe('APEX10');
    expect(component.promoError()).toContain('ne može provjeriti');
  });

  it('drops a saved promo code that no longer works', () => {
    expect(recheckSavedPromo(400, '1304')).toBeNull();
  });

  it('checks a saved promo code again on its own after it could not be checked', fakeAsync(() => {
    recheckSavedPromo(503);

    tick(3000);
    const check = http.expectOne(`${url}/promo-codes/check`);
    expect(check.request.body.code).toBe('APEX10');
    check.flush({ code: 'APEX10', discountType: 'Percent', discountValue: 10, discount: 2.5,
      items: [{ variantId: 'v-tee', unitDiscount: 2.5 }] });

    expect(component.discount()).toBe(2.5);
    expect(component.promoError()).toBeNull();
    fixture.destroy();
  }));

  it('counts only the newest promo check, an older answer is for another cart', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }]);

    component.promoInput.set('prvi');
    component.applyPromo();
    const first = http.expectOne(`${url}/promo-codes/check`);
    component.promoInput.set('drugi');
    component.applyPromo();
    const second = http.expectOne(`${url}/promo-codes/check`);

    expect(first.cancelled).toBeTrue();
    second.flush({ code: 'DRUGI', discountType: 'Percent', discountValue: 10, discount: 2.5,
      items: [{ variantId: 'v-tee', unitDiscount: 2.5 }] });
    expect(component.promo()?.code).toBe('DRUGI');
  });

  it('does not let anyone pay while the shop has no BoxNow partner id', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }], [tee, socks], { ...settings, boxNowPartnerId: null as any });
    component.accepted.set(true);
    fixture.detectChanges();

    expect(component.deliveryUnavailable()).toBeTrue();
    expect(component.canPay()).toBeFalse();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Dostava trenutno nije dostupna');
  });

  it('marks the cart as not for search engines', () => {
    open([{ variantId: 'v-tee', price: 25, quantity: 1 }]);
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
  });
});
