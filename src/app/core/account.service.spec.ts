import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AccountService } from './account.service';
import { TokenStore } from './token.store';
import { authInterceptor } from './auth.interceptor';
import { environment } from '../../environments/environment';
import { clearShopStorage } from '../../testing/products';

describe('AccountService and the login token', () => {
  let http: HttpTestingController;
  const api = environment.apiUrl;

  beforeEach(() => {
    clearShopStorage();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    clearShopStorage();
  });

  const me = (isClient: boolean) => ({ name: 'Ana', email: 'ana@example.com', isClient, clientDiscountPercent: 10 });

  it('logs in, keeps the token and loads who is logged in', () => {
    const account = TestBed.inject(AccountService);
    let name = '';

    account.login('ana', 'lozinka').subscribe((x) => (name = x.name));
    const login = http.expectOne(`${api}/shop/login`);
    expect(login.request.body).toEqual({ username: 'ana', password: 'lozinka' });
    login.flush({ token: 'token-1' });

    const loadMe = http.expectOne(`${api}/shop/me`);
    expect(loadMe.request.headers.get('Authorization')).toBe('Bearer token-1');
    loadMe.flush(me(true));

    expect(name).toBe('Ana');
    expect(account.isLoggedIn()).toBeTrue();
    expect(localStorage.getItem('apex-shop-token')).toBe('token-1');
  });

  it('does not keep the token when who is logged in cannot be loaded', () => {
    const account = TestBed.inject(AccountService);
    let failed = false;

    account.login('ana', 'lozinka').subscribe({ error: () => (failed = true) });
    http.expectOne(`${api}/shop/login`).flush({ token: 'token-1' });
    http.expectOne(`${api}/shop/me`).flush({}, { status: 500, statusText: 'Server Error' });

    expect(failed).toBeTrue();
    expect(account.isLoggedIn()).toBeFalse();
    expect(localStorage.getItem('apex-shop-token')).toBeNull();
  });

  it('tries again to load who is logged in when that failed as the site opened', fakeAsync(() => {
    localStorage.setItem('apex-shop-token', 'token-1');
    const account = TestBed.inject(AccountService);

    http.expectOne(`${api}/shop/me`).flush({}, { status: 503, statusText: 'Unavailable' });
    expect(account.me()).toBeNull();
    expect(account.isLoggedIn()).toBeTrue();

    tick(3000);
    http.expectOne(`${api}/shop/me`).flush(me(true));
    expect(account.clientDiscount()).toBe(10);
  }));

  it('loads who is logged in again on a page that needs it, after the tries at the start gave up', fakeAsync(() => {
    localStorage.setItem('apex-shop-token', 'token-1');
    const account = TestBed.inject(AccountService);
    for (let i = 0; i < 3; i++) {
      http.expectOne(`${api}/shop/me`).flush({}, { status: 0, statusText: 'Unknown Error' });
      tick(3000);
    }

    account.ensureMe();
    http.expectOne(`${api}/shop/me`).flush(me(false));
    expect(account.me()?.name).toBe('Ana');

    // Loaded: asking again sends nothing.
    account.ensureMe();
    http.expectNone(`${api}/shop/me`);
  }));

  it('gives the client discount only to clients of the studio', () => {
    const account = TestBed.inject(AccountService);

    account.me.set(me(true));
    expect(account.clientDiscount()).toBe(10);

    account.me.set(me(false));
    expect(account.clientDiscount()).toBe(0);

    account.me.set(null);
    expect(account.clientDiscount()).toBe(0);
  });

  it('logs out on the server and forgets the login here', () => {
    TestBed.inject(TokenStore).set('token-1');
    const account = TestBed.inject(AccountService);
    http.expectOne(`${api}/shop/me`).flush(me(true));

    account.logout();

    const logout = http.expectOne(`${api}/authentication/logout`);
    expect(logout.request.headers.get('Authorization')).toBe('Bearer token-1');
    logout.flush({});
    expect(account.isLoggedIn()).toBeFalse();
    expect(localStorage.getItem('apex-shop-token')).toBeNull();
  });

  it('sends the token only to the API', () => {
    TestBed.inject(TokenStore).set('token-1');
    const client = TestBed.inject(HttpClient);

    client.get('https://example.com/other').subscribe();
    client.get(`${api}/shop/products`).subscribe();

    expect(http.expectOne('https://example.com/other').request.headers.has('Authorization')).toBeFalse();
    expect(http.expectOne(`${api}/shop/products`).request.headers.get('Authorization')).toBe('Bearer token-1');
  });

  it('logs out when the API says the session ended', () => {
    const tokens = TestBed.inject(TokenStore);
    tokens.set('token-1');

    TestBed.inject(HttpClient).get(`${api}/shop/my-orders`).subscribe({ error: () => {} });
    http.expectOne(`${api}/shop/my-orders`).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(tokens.token()).toBeNull();
  });

  it('keeps the login on other errors', () => {
    const tokens = TestBed.inject(TokenStore);
    tokens.set('token-1');

    TestBed.inject(HttpClient).get(`${api}/shop/my-orders`).subscribe({ error: () => {} });
    http.expectOne(`${api}/shop/my-orders`).flush({}, { status: 500, statusText: 'Server Error' });

    expect(tokens.token()).toBe('token-1');
  });
});
