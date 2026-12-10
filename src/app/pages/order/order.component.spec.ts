import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { OrderComponent } from './order.component';
import { environment } from '../../../environments/environment';
import { Order } from '../../core/models';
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
});
