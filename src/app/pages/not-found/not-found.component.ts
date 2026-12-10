import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="container page">
      <h1>Stranica nije pronađena</h1>
      <p class="muted">Proizvod ili stranica više ne postoji.</p>
      <a routerLink="/" class="button">Natrag u shop</a>
    </section>
  `,
  styles: `.page { padding: 64px 16px; text-align: center; } h1 { font-size: 22px; margin-bottom: 12px; }`
})
export class NotFoundComponent {
  constructor(seo: SeoService, router: Router) {
    seo.set({ title: 'Stranica nije pronađena', path: router.url.split(/[?#]/)[0], noindex: true });
  }
}
