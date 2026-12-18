import { routes } from './app.routes';
import { LegalComponent } from './pages/legal/legal.component';

describe('routes', () => {
  it('has every Croatian address the shop links to', () => {
    const paths = routes.map((x) => x.path);
    for (const path of ['', 'proizvod/:slug', 'kosarica', 'narudzba/:id', 'prijava', 'favoriti', 'moje-narudzbe',
      'kontakt', 'cjenici', 'uvjeti-kupnje', 'povrat-i-reklamacije', 'privatnost']) {
      expect(paths).withContext(path).toContain(path);
    }
  });

  it('shows the right legal page on each legal address', () => {
    const legal = Object.fromEntries(routes.filter((x) => x.component === LegalComponent).map((x) => [x.path, x.data?.['page']]));
    expect(legal).toEqual({ 'uvjeti-kupnje': 'terms', 'povrat-i-reklamacije': 'returns', privatnost: 'privacy' });
  });

  it('ends with the not found page', () => {
    expect(routes[routes.length - 1].path).toBe('**');
  });
});
