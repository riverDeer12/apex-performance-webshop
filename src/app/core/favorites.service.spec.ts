import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FavoritesService } from './favorites.service';
import { TokenStore } from './token.store';
import { environment } from '../../environments/environment';
import { clearShopStorage } from '../../testing/products';

describe('FavoritesService', () => {
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/shop/favorites`;
  const tee = { id: 'p1', slug: 'majica' };

  beforeEach(() => {
    clearShopStorage();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    clearShopStorage();
  });

  const visits = () => http.match(`${environment.apiUrl}/shop/visits`);

  describe('for visitors', () => {
    it('keeps favorites in the browser with the size and color picked', () => {
      const favorites = TestBed.inject(FavoritesService);
      TestBed.flushEffects();

      favorites.toggle(tee, 'M', 'Crna');
      TestBed.flushEffects();

      expect(favorites.has('p1')).toBeTrue();
      expect(favorites.item('p1')).toEqual({ productId: 'p1', size: 'M', color: 'Crna' });
      expect(JSON.parse(localStorage.getItem('apex-shop-favorites')!)).toEqual([{ productId: 'p1', size: 'M', color: 'Crna' }]);
      // A new favorite is counted like a page view.
      expect(visits().map((x) => x.request.body)).toEqual([{ path: '/favorit/majica' }]);
    });

    it('changes the size of a favorite without counting it again', () => {
      const favorites = TestBed.inject(FavoritesService);
      favorites.save(tee, 'M', 'Crna');
      visits().forEach((x) => x.flush({}));

      favorites.save(tee, 'L', 'Crna');

      expect(favorites.count()).toBe(1);
      expect(favorites.item('p1')?.size).toBe('L');
      expect(visits().length).toBe(0);
    });

    it('removes a favorite when toggled again', () => {
      const favorites = TestBed.inject(FavoritesService);
      favorites.toggle(tee);
      visits().forEach((x) => x.flush({}));

      favorites.toggle(tee);

      expect(favorites.has('p1')).toBeFalse();
    });

    it('reads favorites saved by earlier versions as bare ids', () => {
      localStorage.setItem('apex-shop-favorites', JSON.stringify(['p1', { productId: 'p2', size: 'S' }, 42]));

      const favorites = TestBed.inject(FavoritesService);

      expect(favorites.items()).toEqual([
        { productId: 'p1', size: null, color: null },
        { productId: 'p2', size: 'S', color: null },
      ]);
    });
  });

  describe('for logged in members', () => {
    it('moves the browser favorites to the account when logging in', () => {
      localStorage.setItem('apex-shop-favorites', JSON.stringify([{ productId: 'p1', size: 'M', color: null }]));
      const favorites = TestBed.inject(FavoritesService);

      TestBed.inject(TokenStore).set('token-1');
      TestBed.flushEffects();

      const merge = http.expectOne(`${url}/merge`);
      expect(merge.request.body).toEqual({ items: [{ productId: 'p1', size: 'M', color: null }] });
      merge.flush([{ productId: 'p1', size: 'M', color: null }, { productId: 'p9' }]);
      TestBed.flushEffects();

      expect(favorites.ids()).toEqual(['p1', 'p9']);
      expect(JSON.parse(localStorage.getItem('apex-shop-favorites')!)).toEqual([]);
    });

    it('saves on the account and puts the list back when that fails', () => {
      TestBed.inject(TokenStore).set('token-1');
      const favorites = TestBed.inject(FavoritesService);
      TestBed.flushEffects();
      // Logged in before the page loaded: the shop asks who it is.
      http.expectOne(`${environment.apiUrl}/shop/me`).flush({ name: 'Ana', email: 'a@example.com', isClient: false, clientDiscountPercent: 0 });
      http.expectOne(url).flush([]);

      favorites.save(tee, 'M', 'Crna');
      expect(favorites.has('p1')).toBeTrue();

      const put = http.expectOne(`${url}/p1`);
      expect(put.request.method).toBe('PUT');
      expect(put.request.body).toEqual({ size: 'M', color: 'Crna' });
      put.flush({}, { status: 500, statusText: 'Server Error' });
      visits().forEach((x) => x.flush({}));

      expect(favorites.has('p1')).toBeFalse();
    });

    it('keeps a heart given while the account list loads, and sends it after', () => {
      localStorage.setItem('apex-shop-favorites', JSON.stringify([{ productId: 'p5', size: null, color: null }]));
      const favorites = TestBed.inject(FavoritesService);
      TestBed.inject(TokenStore).set('token-1');
      TestBed.flushEffects();
      const merge = http.expectOne(`${url}/merge`);

      favorites.save(tee, 'M', null);
      http.expectNone(`${url}/p1`);

      merge.flush([{ productId: 'p5' }]);
      const put = http.expectOne(`${url}/p1`);
      expect(put.request.method).toBe('PUT');
      put.flush({});
      visits().forEach((x) => x.flush({}));

      expect(favorites.ids()).toEqual(['p1', 'p5']);
    });

    it('puts back only the favorite the account refused, not other changes made meanwhile', () => {
      TestBed.inject(TokenStore).set('token-1');
      const favorites = TestBed.inject(FavoritesService);
      TestBed.flushEffects();
      http.expectOne(`${environment.apiUrl}/shop/me`).flush({ name: 'Ana', email: 'a@example.com', isClient: false, clientDiscountPercent: 0 });
      http.expectOne(url).flush([]);

      favorites.save(tee, 'M', null);
      favorites.save({ id: 'p2', slug: 'hlace' }, null, null);
      const first = http.expectOne(`${url}/p1`);
      const second = http.expectOne(`${url}/p2`);
      first.flush({}, { status: 500, statusText: 'Server Error' });
      second.flush({});
      visits().forEach((x) => x.flush({}));

      expect(favorites.ids()).toEqual(['p2']);
    });

    it('empties the list here when logging out', () => {
      TestBed.inject(TokenStore).set('token-1');
      const favorites = TestBed.inject(FavoritesService);
      TestBed.flushEffects();
      // Logged in before the page loaded: the shop asks who it is.
      http.expectOne(`${environment.apiUrl}/shop/me`).flush({ name: 'Ana', email: 'a@example.com', isClient: false, clientDiscountPercent: 0 });
      http.expectOne(url).flush([{ productId: 'p1' }]);
      expect(favorites.count()).toBe(1);

      TestBed.inject(TokenStore).set(null);
      TestBed.flushEffects();

      expect(favorites.count()).toBe(0);
    });
  });
});
