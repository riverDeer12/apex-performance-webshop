import { TestBed } from '@angular/core/testing';
import { RecentlyViewedService } from './recently-viewed.service';
import { clearShopStorage } from '../../testing/products';

describe('RecentlyViewedService', () => {
  beforeEach(clearShopStorage);
  afterEach(clearShopStorage);

  it('keeps the newest first, each product once, at most 12', () => {
    const recent = TestBed.inject(RecentlyViewedService);

    for (let i = 1; i <= 14; i++) recent.add(`p${i}`);
    recent.add('p5');

    expect(recent.ids()[0]).toBe('p5');
    expect(recent.ids().length).toBe(12);
    expect(recent.ids().filter((x) => x === 'p5').length).toBe(1);
    expect(recent.ids()).not.toContain('p1');
  });

  it('ignores a saved value that is not a list of ids', () => {
    localStorage.setItem('apex-shop-recent', JSON.stringify({ not: 'a list' }));
    expect(TestBed.inject(RecentlyViewedService).ids()).toEqual([]);

    TestBed.resetTestingModule();
    localStorage.setItem('apex-shop-recent', JSON.stringify(['a', 3, 'b']));
    expect(TestBed.inject(RecentlyViewedService).ids()).toEqual(['a', 'b']);
  });
});
