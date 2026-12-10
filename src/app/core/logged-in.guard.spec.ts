import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { loggedInGuard } from './logged-in.guard';
import { TokenStore } from './token.store';
import { routes } from '../app.routes';
import { clearShopStorage } from '../../testing/products';

describe('loggedInGuard', () => {
  beforeEach(() => {
    clearShopStorage();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
  });

  afterEach(clearShopStorage);

  const check = (url: string) => TestBed.runInInjectionContext(() =>
    loggedInGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));

  it('sends visitors to the login, back to the page after it', () => {
    const result = check('/moje-narudzbe');

    expect(result instanceof UrlTree).toBeTrue();
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/prijava?povratak=%2Fmoje-narudzbe');
  });

  it('lets logged in members in', () => {
    TestBed.inject(TokenStore).set('token-1');
    expect(check('/moje-narudzbe')).toBeTrue();
    TestBed.inject(HttpTestingController).match(() => true).forEach((x) => x.flush({}));
  });

  it('guards my orders', () => {
    expect(routes.find((x) => x.path === 'moje-narudzbe')?.canActivate).toContain(loggedInGuard);
  });
});
