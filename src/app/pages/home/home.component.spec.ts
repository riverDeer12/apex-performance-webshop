import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { HomeComponent } from './home.component';
import { environment } from '../../../environments/environment';
import { clearShopStorage, product } from '../../../testing/products';

describe('HomeComponent and the address', () => {
  let http: HttpTestingController;
  const tanktop = product({ id: 'tanktop', name: 'Tanktop' });
  const tee = product({ id: 'tee', name: 'Majica' });

  async function openCatalog(url: string): Promise<{ harness: RouterTestingHarness; home: HomeComponent }> {
    const harness = await RouterTestingHarness.create();
    const home = await harness.navigateByUrl(url, HomeComponent);
    http.match(`${environment.apiUrl}/shop/settings`).forEach((x) => x.flush({ clientDiscountPercent: 0 }));
    http.match(`${environment.apiUrl}/shop/products`).forEach((x) => x.flush([tanktop, tee]));
    return { harness, home };
  }

  beforeEach(() => {
    clearShopStorage();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([{ path: '', component: HomeComponent }])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => clearShopStorage());

  it('searches when the header search changes the address of the open catalog', async () => {
    const { harness, home } = await openCatalog('/');
    expect(home.matching().length).toBe(2);

    await harness.navigateByUrl('/?trazi=tanktop');

    expect(home.filter().search).toBe('tanktop');
    expect(home.matching().map((x) => x.id)).toEqual(['tanktop']);
  });

  it('shows everything again when the logo leads back to the plain address', async () => {
    const { harness, home } = await openCatalog('/?boja=Crna&sort=najnovije');
    expect(home.filter().colors).toEqual(['Crna']);

    await harness.navigateByUrl('/');

    expect(home.filter().colors).toEqual([]);
    expect(home.sort()).toBe('preporuceno');
  });

  it('keeps a space just typed into the search box', async () => {
    const { harness, home } = await openCatalog('/');

    home.setSearch('crna ');
    await harness.fixture.whenStable();

    expect(home.filter().search).toBe('crna ');
  });
});
