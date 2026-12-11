import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { OrderComponent } from './order.component';
import { environment } from '../../../environments/environment';
import { Order } from '../../core/models';
import { CartService } from '../../core/cart.service';
import { clearShopStorage } from '../../../testing/products';

describe('OrderComponent', () => {
  let http: HttpTestingController;

  const order = (changes: Partial<Order>): Order => ({
    id: 'o1', number: 'AP-261209-4821', status: 'Paid', customerName: 'Ana', customerEmail: 'ana@example.com',
    subtotal: 25, promoCode: null, discount: 0, clientDiscountPercent: null, shippingPrice: 3.5, total: 28.5,
    createdAt: '2026-12-09T10:00:00Z', paidAt: '2026-12-09T10:01:00Z', shippedAt: null, boxNowParcelId: null,
    boxNowLockerAddress: 'Ulica 1', boxNowLockerPostalCode: '10000',
    items: [{ productName: 'Majica', variantName: 'M', unitPrice: 25, unitDiscount: 0, quantity: 1 }],
    ...changes,
  });

  function show(changes: Partial<Order>): HTMLElement {
    const fixture = TestBed.createComponent(OrderComponent);
    http.expectOne(`${environment.apiUrl}/shop/orders/o1?sessionId=cs_1`).flush(order(changes));
    http.match(`${environment.apiUrl}/shop/products`).forEach((x) => x.flush([]));
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => {
    clearShopStorage();
    TestBed.configureTestingModule({
      imports: [OrderComponent],
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: {
          paramMap: convertToParamMap({ id: 'o1' }), queryParamMap: convertToParamMap({ session_id: 'cs_1' }) } } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    clearShopStorage();
  });

  it('thanks the customer for a paid order', () => {
    expect(show({ status: 'Paid' }).textContent).toContain('Hvala na narudžbi!');
  });

  it('sends the customer back to the cart when the payment expired', () => {
    const page = show({ status: 'Cancelled', paidAt: null });

    expect(page.textContent).toContain('Narudžba nije plaćena');
    expect(page.querySelector('a[href="/kosarica"]')).not.toBeNull();
  });

  it('says a paid order was cancelled by the shop, not that the payment expired', () => {
    const page = show({ status: 'Cancelled' });

    expect(page.textContent).toContain('Narudžba AP-261209-4821 je otkazana');
    expect(page.textContent).not.toContain('nije plaćena');
    expect(page.querySelector('a[href="/kontakt?narudzba=AP-261209-4821"]')).not.toBeNull();
  });

  it('says the money was returned for a refunded order', () => {
    expect(show({ status: 'Refunded' }).textContent).toContain('Novac je vraćen');
  });

  it('shows free shipping as free, not as 0,00 €', () => {
    const page = show({ status: 'Paid', shippingPrice: 0, total: 25 });
    const shipping = [...page.querySelectorAll('tr.sum')].find((x) => x.textContent?.includes('Dostava'));
    expect(shipping?.textContent).toContain('Besplatno');
  });

  const tee = { variantId: 'v1', slug: 'majica', name: 'Majica', variantName: 'M', price: 25, imageId: null };

  it('empties the cart when the order paid for with it comes back paid', () => {
    const cart = TestBed.inject(CartService);
    cart.add(tee, 1);
    cart.startCheckout('o1');

    show({ status: 'Paid' });

    expect(cart.items()).toEqual([]);
  });

  it('keeps a new cart when an older paid order is opened again', () => {
    const cart = TestBed.inject(CartService);
    cart.add(tee, 1);
    cart.promoCode.set('APEX10');

    show({ status: 'Paid' });

    expect(cart.items().length).toBe(1);
    expect(cart.promoCode()).toBe('APEX10');
  });

  it('shows the products before the discount, so the rows add up to the total', () => {
    const page = show({ status: 'Paid', subtotal: 25, discount: 2.5, clientDiscountPercent: 10, total: 26,
      items: [{ productName: 'Majica', variantName: 'M', unitPrice: 25, unitDiscount: 2.5, quantity: 1 }] });

    expect(page.querySelector('td.price')?.textContent).toContain('25,00');
  });

  it('stops asking about the payment once the customer leaves the page', fakeAsync(() => {
    const fixture = TestBed.createComponent(OrderComponent);
    http.expectOne(`${environment.apiUrl}/shop/orders/o1?sessionId=cs_1`).flush(order({ status: 'Pending' }));

    tick(2000);
    const second = http.expectOne(`${environment.apiUrl}/shop/orders/o1?sessionId=cs_1`);
    fixture.destroy();

    expect(second.cancelled).toBeTrue();
    tick(20000);
    http.expectNone(`${environment.apiUrl}/shop/orders/o1?sessionId=cs_1`);
  }));
});
