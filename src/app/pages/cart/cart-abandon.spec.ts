import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { CartComponent } from './cart.component';
import { environment } from '../../../environments/environment';
import { clearShopStorage, product } from '../../../testing/products';

describe('CartComponent back from Stripe without paying', () => {
  const url = `${environment.apiUrl}/shop`;
  const settings = { shippingPrice: 3.5, freeShippingFrom: 50, boxNowPartnerId: '1', clientDiscountPercent: 10 };
  const tee = product({ id: 'tee', price: 25 }, [{ id: 'v-tee' }]);

  beforeEach(() => {
    clearShopStorage();
    localStorage.setItem('apex-shop-cart', JSON.stringify([
      { variantId: 'v-tee', slug: 'tee', name: 'tee', variantName: 'M', imageId: null, price: 25, quantity: 1 }]));
    localStorage.setItem('apex-shop-locker', JSON.stringify({ id: '42', address: 'Ulica 1', postalCode: '10000' }));

    TestBed.configureTestingModule({
      imports: [CartComponent],
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({ odustao: 'o1' }) } } },
      ],
    });
  });

  afterEach(clearShopStorage);

  it('gives back the pieces the checkout held, then checks the stock', () => {
    const http = TestBed.inject(HttpTestingController);
    const component = TestBed.createComponent(CartComponent).componentInstance;
    http.expectOne(`${url}/settings`).flush(settings);

    // Products are checked only after the hold was given back.
    http.expectNone(`${url}/products`);
    const abandon = http.expectOne(`${url}/orders/o1/abandon`);
    expect(abandon.request.method).toBe('POST');
    abandon.flush(null, { status: 204, statusText: 'No Content' });

    http.expectOne(`${url}/products`).flush([tee]);
    expect(component.unavailable().size).toBe(0);
    http.verify();
  });

  it('checks the stock even when giving back failed', () => {
    const http = TestBed.inject(HttpTestingController);
    TestBed.createComponent(CartComponent);
    http.expectOne(`${url}/settings`).flush(settings);

    http.expectOne(`${url}/orders/o1/abandon`).flush({}, { status: 500, statusText: 'Server Error' });

    http.expectOne(`${url}/products`).flush([tee]);
    http.verify();
  });
});
