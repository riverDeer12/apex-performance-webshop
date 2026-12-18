import { Component, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ShopApiService } from '../../core/shop-api.service';
import { SeoService } from '../../core/seo.service';
import { PriceListFile } from '../../core/models';

/**
 * Daily price lists of the last 30 days (CSV for Excel), required for shops selling to consumers.
 * A new one is published every morning and whenever a price changes.
 */
@Component({
  selector: 'app-price-lists',
  imports: [DatePipe],
  templateUrl: './price-lists.component.html',
  styleUrl: './price-lists.component.scss'
})
export class PriceListsComponent {
  readonly files = signal<PriceListFile[]>([]);
  readonly state = signal<'loading' | 'ready' | 'error'>('loading');

  constructor(api: ShopApiService, seo: SeoService) {
    seo.set({
      title: 'Cjenici',
      description: 'Dnevni cjenici shopa Apex Performance s baznim i najnižim cijenama u zadnjih 30 dana.',
      path: '/cjenici'
    });

    api.getPriceLists().subscribe({
      next: (files) => {
        this.files.set(files);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }
}
