import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ShopApiService } from './shop-api.service';
import { environment } from '../../environments/environment';

describe('ShopApiService', () => {
  let api: ShopApiService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/shop`;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(ShopApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads the products once per visit until asked to refresh', () => {
    api.getProducts().subscribe();
    api.getProducts().subscribe();
    http.expectOne(`${url}/products`).flush([]);

    api.refreshProducts();
    api.getProducts().subscribe();
    http.expectOne(`${url}/products`).flush([]);
  });

  it('sends only variants and quantities to the checkout, prices come from the shop', () => {
    const item = { variantId: 'v1', slug: 'majica', name: 'Majica', variantName: 'M', price: 1, imageId: null, quantity: 2 };

    api.checkout([item], { id: '42', address: 'Ulica 1', postalCode: '10000' }, 'APEX10').subscribe();

    expect(http.expectOne(`${url}/checkout`).request.body).toEqual({
      items: [{ variantId: 'v1', quantity: 2 }],
      boxNowLockerId: '42',
      boxNowLockerAddress: 'Ulica 1',
      boxNowLockerPostalCode: '10000',
      promoCode: 'APEX10',
    });
  });

  it('encodes product addresses', () => {
    api.getProduct('majica crna/xl').subscribe();
    http.expectOne(`${url}/products/majica%20crna%2Fxl`).flush({});
    expect(api.shareUrl('a b')).toBe(`${url}/share/a%20b`);
  });

  it('asks for the order with the Stripe session', () => {
    api.getOrder('o1', 'cs_test_1').subscribe();
    http.expectOne(`${url}/orders/o1?sessionId=cs_test_1`).flush({});
  });

  it('counts a page view and ignores a failure', () => {
    api.countVisit('/proizvod/majica');
    const visit = http.expectOne(`${url}/visits`);
    expect(visit.request.body).toEqual({ path: '/proizvod/majica' });
    visit.flush({}, { status: 500, statusText: 'Server Error' });
  });
});
