import {
  activeFilterCount, colorHexes, compareSizes, emptyFilter, facet, keywordGroup, keywordValue, matches, normalize,
  sizeKind, suggestions, swatchBackground,
} from './catalog';
import { product } from '../../testing/products';

describe('catalog', () => {
  describe('normalize', () => {
    it('ignores case, Croatian diacritics and spaces around', () => {
      expect(normalize('  Čarape ŠĆŽĐ ')).toBe('carape sczd');
      expect(normalize('Đon')).toBe('don');
    });
  });

  describe('search and filters', () => {
    const tee = product({ name: 'Majica Apex', category: 'Majice', price: 25, gender: 'men', keywords: ['materijal: pamuk'] },
      [{ size: 'M', color: 'Crna', inStock: true }, { size: 'L', color: 'Bijela', inStock: false }]);
    const socks = product({ name: 'Čarape', category: 'Čarape', price: 8, gender: 'unisex', keywords: ['materijal: bambus'] },
      [{ size: '39–42', color: 'Bijela', inStock: true }]);
    const leggings = product({ name: 'Tajice', category: 'Hlače', price: 45, gender: 'women', keywords: ['aktivnost: trčanje'] },
      [{ size: 'S', color: 'Crna', inStock: true }]);

    const filter = (changes: Partial<ReturnType<typeof emptyFilter>>) => ({ ...emptyFilter(), ...changes });

    it('finds products by every word of the search, without diacritics', () => {
      expect(matches(socks, filter({ search: 'carape' }))).toBeTrue();
      expect(matches(tee, filter({ search: 'apex majica' }))).toBeTrue();
      expect(matches(tee, filter({ search: 'apex carape' }))).toBeFalse();
    });

    it('searches the category, description and keywords too', () => {
      expect(matches(tee, filter({ search: 'pamuk' }))).toBeTrue();
      expect(matches(leggings, filter({ search: 'hlace' }))).toBeTrue();
    });

    it('keeps unisex products in the women and men lists', () => {
      expect(matches(socks, filter({ gender: 'women' }))).toBeTrue();
      expect(matches(socks, filter({ gender: 'men' }))).toBeTrue();
      expect(matches(tee, filter({ gender: 'women' }))).toBeFalse();
      expect(matches(leggings, filter({ gender: 'women' }))).toBeTrue();
    });

    it('filters by price range, both ends included', () => {
      expect(matches(tee, filter({ priceMin: 25, priceMax: 25 }))).toBeTrue();
      expect(matches(tee, filter({ priceMin: 26 }))).toBeFalse();
      expect(matches(tee, filter({ priceMax: 24.99 }))).toBeFalse();
    });

    it('filters a member by the member price they see', () => {
      // 25 € with 10 % off is 22,50 € for the member.
      expect(matches(tee, filter({ priceMax: 23 }), 10)).toBeTrue();
      expect(matches(tee, filter({ priceMax: 23 }))).toBeFalse();
      expect(matches(tee, filter({ priceMin: 23 }), 10)).toBeFalse();
      expect(facet([tee, socks], filter({ priceMax: 23 }), 'categories', 10).map((x) => x.value).sort())
        .toEqual(['Majice', 'Čarape'].sort());
    });

    it('treats values of one filter as alternatives', () => {
      expect(matches(tee, filter({ categories: ['Čarape', 'Majice'] }))).toBeTrue();
      expect(matches(tee, filter({ categories: ['Čarape'] }))).toBeFalse();
    });

    it('needs one variant with the picked color and size, in stock when asked', () => {
      expect(matches(tee, filter({ colors: ['bijela'], sizes: ['L'] }))).toBeTrue();
      expect(matches(tee, filter({ colors: ['bijela'], sizes: ['L'], inStockOnly: true }))).toBeFalse();
      // Black M and white L exist, black L does not.
      expect(matches(tee, filter({ colors: ['Crna'], sizes: ['L'] }))).toBeFalse();
    });

    it('needs every keyword group picked, any keyword within a group', () => {
      expect(matches(tee, filter({ keywords: ['materijal: pamuk', 'materijal: bambus'] }))).toBeTrue();
      expect(matches(tee, filter({ keywords: ['materijal: pamuk', 'aktivnost: trčanje'] }))).toBeFalse();
    });

    it('counts the filters of the side panel, not the search or gender', () => {
      expect(activeFilterCount(emptyFilter())).toBe(0);
      expect(activeFilterCount(filter({ search: 'x', gender: 'men' }))).toBe(0);
      expect(activeFilterCount(filter({ colors: ['Crna', 'Bijela'], inStockOnly: true, priceMin: 10, priceMax: 20 }))).toBe(4);
    });

    it('counts each filter value as if it were picked, ignoring the filter itself', () => {
      const products = [tee, socks, leggings];
      const colors = facet(products, filter({ colors: ['Crna'] }), 'colors');

      expect(colors).toEqual([{ value: 'Crna', count: 2 }, { value: 'Bijela', count: 2 }]);
      expect(facet(products, filter({ gender: 'men' }), 'categories'))
        .toEqual([{ value: 'Majice', count: 1 }, { value: 'Čarape', count: 1 }, { value: 'Hlače', count: 0 }]);
    });

    it('lists one spelling of a color written differently', () => {
      const a = product({}, [{ color: 'Crna' }]);
      const b = product({}, [{ color: 'crna' }]);
      expect(facet([a, b], emptyFilter(), 'colors').map((x) => x.value)).toEqual(['Crna']);
    });
  });

  describe('keywords', () => {
    it('splits a known group from its value', () => {
      expect(keywordGroup('Materijal: pamuk')).toBe('materijal');
      expect(keywordValue('materijal:  pamuk ')).toBe('pamuk');
    });

    it('keeps unknown groups and plain keywords whole', () => {
      expect(keywordGroup('boja: crna')).toBe('');
      expect(keywordValue('boja: crna')).toBe('boja: crna');
      expect(keywordGroup('novo')).toBe('');
    });
  });

  describe('sizes', () => {
    it('tells letters, numbers and other sizes apart', () => {
      expect(sizeKind('XL')).toBe('letters');
      expect(sizeKind('s/m')).toBe('letters');
      expect(sizeKind('42')).toBe('numbers');
      expect(sizeKind('42,5')).toBe('numbers');
      expect(sizeKind('39–42')).toBe('other');
      expect(sizeKind('Uni')).toBe('other');
    });

    it('orders letters by size, then numbers, then the rest', () => {
      expect(['Uni', '42', 'XL', 'S', '38', 'M', '3XL', 'XS'].sort(compareSizes))
        .toEqual(['XS', 'S', 'M', 'XL', '3XL', '38', '42', 'Uni']);
      expect(['10', '9.5', '9'].sort(compareSizes)).toEqual(['9', '9.5', '10']);
    });
  });

  describe('colors', () => {
    it('knows Croatian and English names, with or without diacritics', () => {
      expect(colorHexes('Crna')).toEqual(['#16181d']);
      expect(colorHexes('black')).toEqual(['#16181d']);
      expect(colorHexes('Žuta')).toEqual(['#f2c94c']);
    });

    it('splits combined colors', () => {
      expect(colorHexes('Crno-bijela')).toEqual(['#16181d', '#ffffff']);
      expect(colorHexes('crna i siva')).toEqual(['#16181d', '#8b9099']);
    });

    it('shows a pattern for unknown colors and stripes for combined ones', () => {
      expect(swatchBackground('nepoznata')).toContain('repeating-linear-gradient');
      expect(swatchBackground('Crna')).toBe('#16181d');
      expect(swatchBackground('Crno-bijela')).toBe('linear-gradient(135deg, #16181d 0% 50%, #ffffff 50% 100%)');
    });
  });

  describe('suggestions', () => {
    it('puts products picked in the administration first, in both directions', () => {
      const tee = product({ id: 'tee', relatedProductIds: ['shorts'] });
      const shorts = product({ id: 'shorts', category: 'Hlače' });
      const cap = product({ id: 'cap', category: 'Kape', relatedProductIds: ['tee'] });
      const bag = product({ id: 'bag', category: 'Torbe' });

      expect(suggestions(tee, [tee, bag, cap, shorts]).slice(0, 2).map((x) => x.id)).toEqual(['shorts', 'cap']);
    });

    it('never suggests the product itself or something out of stock', () => {
      const tee = product({ id: 'tee' });
      const soldOut = product({ id: 'sold', category: 'Hlače' }, [{ inStock: false }]);

      const result = suggestions(tee, [tee, soldOut]).map((x) => x.id);
      expect(result).not.toContain('tee');
      expect(result).not.toContain('sold');
    });

    it('mixes other categories, matching colors first, at most 8', () => {
      const tee = product({ id: 'tee' }, [{ color: 'Plava' }]);
      const others = ['Hlače', 'Čarape', 'Kape', 'Torbe'].flatMap((category) => [
        product({ id: `${category}-blue`, category }, [{ color: 'Plava' }]),
        product({ id: `${category}-red`, category }, [{ color: 'Crvena' }]),
        product({ id: `${category}-green`, category }, [{ color: 'Zelena' }]),
      ]);

      const result = suggestions(tee, [tee, ...others]);

      expect(result.length).toBe(8);
      expect(result.slice(0, 4).map((x) => x.id).sort()).toEqual(['Hlače-blue', 'Kape-blue', 'Torbe-blue', 'Čarape-blue'].sort());
      expect(new Set(result.slice(0, 4).map((x) => x.category)).size).toBe(4);
    });

    it('falls back to the same category in a shop with one category', () => {
      const tee = product({ id: 'tee' });
      const other = product({ id: 'other' });
      expect(suggestions(tee, [tee, other]).map((x) => x.id)).toEqual(['other']);
    });
  });
});
