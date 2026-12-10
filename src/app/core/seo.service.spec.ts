import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { SeoService } from './seo.service';
import { environment } from '../../environments/environment';

describe('SeoService', () => {
  let seo: SeoService;

  beforeEach(() => {
    seo = TestBed.inject(SeoService);
  });

  afterEach(() => {
    document.getElementById('page-json-ld')?.remove();
    document.querySelector('link[rel=canonical]')?.remove();
  });

  it('sets the title, description and canonical address of a page', () => {
    seo.set({ title: 'Majica', description: 'Crna majica', path: '/proizvod/majica' });

    expect(TestBed.inject(Title).getTitle()).toBe('Majica · Apex Performance Shop');
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe('Crna majica');
    expect(TestBed.inject(Meta).getTag('property="og:url"')?.content).toBe(environment.siteUrl + '/proizvod/majica');
    expect(document.querySelectorAll('link[rel=canonical]').length).toBe(1);
    expect(document.querySelector<HTMLLinkElement>('link[rel=canonical]')?.href)
      .toBe(new URL(environment.siteUrl + '/proizvod/majica').href);
  });

  it('uses the shop name and default description without them', () => {
    seo.set({ path: '/' });

    expect(TestBed.inject(Title).getTitle()).toBe('Apex Performance Shop');
    expect(TestBed.inject(Meta).getTag('name="description"')?.content).toContain('BoxNow');
  });

  it('replaces the structured data of the previous page', () => {
    seo.set({ path: '/a', jsonLd: { '@type': 'Product', name: 'A' } });
    seo.set({ path: '/b', jsonLd: { '@type': 'Product', name: 'B' } });

    const scripts = document.querySelectorAll('#page-json-ld');
    expect(scripts.length).toBe(1);
    expect(JSON.parse(scripts[0].textContent!).name).toBe('B');

    seo.set({ path: '/c' });
    expect(document.getElementById('page-json-ld')).toBeNull();
  });

  it('keeps private pages out of search engines and lets the next page in again', () => {
    const robots = () => TestBed.inject(Meta).getTag('name="robots"')?.content ?? null;

    seo.set({ title: 'Košarica', path: '/kosarica', noindex: true });
    expect(robots()).toBe('noindex, nofollow');

    seo.set({ path: '/' });
    expect(robots()).toBeNull();
  });
});
