import { AfterViewChecked, Component, NgZone, OnDestroy, computed, effect, signal, untracked } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ShopApiService } from '../../core/shop-api.service';
import { CartService, MaxQuantity } from '../../core/cart.service';
import { CartItem, PromoCheck, ShopSettings, clientUnitDiscount, formatPrice } from '../../core/models';
import { AccountService } from '../../core/account.service';
import { SeoService } from '../../core/seo.service';

const BoxNowScript = 'https://widget-cdn.boxnow.hr/map-widget/client/v5.js';

interface BoxNowSelection {
  boxnowLockerId: string;
  boxnowLockerAddressLine1: string;
  boxnowLockerPostalCode: string;
}

/**
 * Cart, the BoxNow locker and the way to Stripe Checkout. Prices and stock
 * are checked again with the shop when the page opens and at checkout.
 */
@Component({
  selector: 'app-cart',
  imports: [RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent implements AfterViewChecked, OnDestroy {
  readonly settings = signal<ShopSettings | null>(null);
  // Variants that are no longer sold or have no stock left.
  readonly unavailable = signal<Set<string>>(new Set());
  // Only products still in the cart count: one removed from it no longer blocks paying.
  readonly hasUnavailable = computed(() => this.cart.items().some((item) => this.unavailable().has(item.variantId)));
  readonly choosingLocker = signal(false);
  readonly paying = signal(false);
  readonly error = signal<string | null>(null);

  readonly promoInput = signal('');
  readonly promo = signal<(PromoCheck & { checkedFor?: string }) | null>(null);
  readonly promoError = signal<string | null>(null);
  readonly checkingPromo = signal(false);

  // Discount per piece from the shop, multiplied here so changing quantities needs no new check.
  readonly discount = computed(() =>
    this.cart.items().reduce((sum, item) => sum + this.discountOf(item) * item.quantity, 0));

  // Terms and the right to withdraw accepted before paying.
  readonly accepted = signal(false);
  readonly productsTotal = computed(() => this.cart.subtotal() - this.discount());

  readonly shipping = computed(() => {
    const settings = this.settings();
    if (!settings) return null;
    return this.productsTotal() >= settings.freeShippingFrom ? 0 : settings.shippingPrice;
  });
  readonly total = computed(() => this.productsTotal() + (this.shipping() ?? 0));
  readonly missingForFree = computed(() => {
    const settings = this.settings();
    return settings ? Math.max(0, settings.freeShippingFrom - this.productsTotal()) : 0;
  });

  // Products in the cart, without quantities: a new product needs a new promo check.
  private readonly variantKey = computed(() => this.cart.items().map((x) => x.variantId).sort().join(','));

  readonly formatPrice = formatPrice;
  readonly maxQuantity = MaxQuantity;

  private mapLoaded = false;

  constructor(public api: ShopApiService, public cart: CartService, public account: AccountService,
              private zone: NgZone, seo: SeoService, route: ActivatedRoute, router: Router) {
    seo.set({ title: 'Košarica', path: '/kosarica', noindex: true });
    api.getSettings().subscribe({ next: (settings) => this.settings.set(settings) });
    this.choosingLocker.set(!cart.locker());

    // Stripe sends a customer who didn't pay back here with ?odustao=<order>: the pieces the
    // checkout held are given back first, so the stock shown (and a new checkout) counts them.
    const abandoned = route.snapshot.queryParamMap.get('odustao');
    if (abandoned) {
      router.navigate([], { queryParams: {}, replaceUrl: true });
      api.abandonCheckout(abandoned).subscribe({
        next: () => this.refreshAfterAbandon(),
        error: () => this.refreshAfterAbandon(),
      });
    } else {
      this.checkProducts();
    }

    effect(() => {
      this.variantKey();
      const code = this.cart.promoCode();
      untracked(() => {
        // Applying a code already checked it for these products.
        if (code && this.cart.items().length > 0) {
          if (this.promo()?.code !== code || !this.promoCovers()) this.checkPromo(code, true);
        }
        else this.promo.set(null);
      });
    });
  }

  applyPromo(): void {
    const code = this.promoInput().trim().toUpperCase();
    if (code) this.checkPromo(code, false);
  }

  removePromo(): void {
    this.cart.promoCode.set(null);
    this.promo.set(null);
    this.promoError.set(null);
    this.promoInput.set('');
  }

  private promoCovers(): boolean {
    return this.promo()?.checkedFor === this.variantKey();
  }

  // Per piece the bigger of the promo code and the client discount counts, like at checkout.
  discountOf(item: CartItem): number {
    const promo = this.promo()?.items.find((x) => x.variantId === item.variantId)?.unitDiscount ?? 0;
    return Math.max(promo, clientUnitDiscount(this.account.clientDiscount(), item.price));
  }

  // Name of the discount line: promo code, client discount or both.
  readonly discountName = computed(() => {
    const promo = this.promo();
    const percent = this.account.clientDiscount();
    const items = this.cart.items();
    const usesPromo = !!promo && items.some((item) => {
      const promoDiscount = promo.items.find((x) => x.variantId === item.variantId)?.unitDiscount ?? 0;
      return promoDiscount > 0 && promoDiscount >= clientUnitDiscount(percent, item.price);
    });
    const usesClient = percent > 0 && items.some((item) =>
      clientUnitDiscount(percent, item.price) > (promo?.items.find((x) => x.variantId === item.variantId)?.unitDiscount ?? 0));

    return [usesPromo ? `Promo kod ${promo!.code}` : '', usesClient ? `Popust za članove ${percent} %` : '']
      .filter(Boolean).join(' + ');
  });

  private checkPromo(code: string, silent: boolean): void {
    this.checkingPromo.set(true);
    this.promoError.set(null);

    this.api.checkPromo(code, this.cart.items()).subscribe({
      next: (promo) => {
        this.checkingPromo.set(false);
        this.promo.set({ ...promo, checkedFor: this.variantKey() });
        this.cart.promoCode.set(promo.code);
        this.promoInput.set('');
      },
      error: (error: HttpErrorResponse) => {
        this.checkingPromo.set(false);
        this.promo.set(null);
        this.promoError.set(this.promoMessage(error, code));
        // A saved code that stopped working is dropped, with the reason shown. When it only couldn't be
        // checked (no network, too many tries, the shop down) it stays, and the checkout checks it again.
        const errorCode = error.error?.errors?.generalErrors?.[0];
        if (!silent || errorCode === '1304' || errorCode === '1305') this.cart.promoCode.set(null);
        if (silent) this.promoInput.set(code);
      },
    });
  }

  private promoMessage(error: HttpErrorResponse, code: string): string {
    const errorCode = error.error?.errors?.generalErrors?.[0];

    if (error.status === 429) return 'Previše pokušaja. Pokušajte ponovno za nekoliko minuta.';
    if (errorCode === '1305') return `Kod ${code} ne vrijedi za proizvode u košarici.`;
    if (errorCode === '1304') return `Kod ${code} ne postoji ili više ne vrijedi.`;
    return 'Kod se trenutno ne može provjeriti. Pokušajte ponovno.';
  }

  // The map is loaded once its element is on the page.
  ngAfterViewChecked(): void {
    if (this.choosingLocker() && !this.mapLoaded && document.getElementById('boxnowmap') && this.settings() &&
      !this.deliveryUnavailable()) {
      this.loadMap();
    }
  }

  ngOnDestroy(): void {
    delete (window as any)._bn_map_widget_config;
  }

  changeLocker(): void {
    this.mapLoaded = false;
    this.choosingLocker.set(true);
  }

  // Without the shop's BoxNow partner id the locker map can't work, so nobody can order.
  readonly deliveryUnavailable = computed(() => {
    const settings = this.settings();
    return !!settings && !(Number(settings.boxNowPartnerId) > 0);
  });

  canPay = () =>
    this.cart.items().length > 0 && !!this.cart.locker() && !this.hasUnavailable() && this.accepted() &&
    !this.paying() && !this.deliveryUnavailable();

  pay(): void {
    const locker = this.cart.locker();
    if (!locker || !this.canPay()) return;

    this.paying.set(true);
    this.error.set(null);

    this.api.checkout(this.cart.items(), locker, this.cart.promoCode()).subscribe({
      // Stripe Checkout returns to /narudzba/{id} after the payment.
      next: (response) => {
        this.cart.startCheckout(response.orderId);
        window.location.href = response.checkoutUrl;
      },
      error: (error: HttpErrorResponse) => {
        this.paying.set(false);

        const errorCode = error.error?.errors?.generalErrors?.[0];
        if (errorCode === '1304' || errorCode === '1305') {
          const code = this.cart.promoCode() ?? '';
          this.removePromo();
          this.promoError.set(this.promoMessage(error, code));
          this.error.set('Promo kod više ne vrijedi i uklonjen je. Provjerite iznos i pokušajte ponovno.');
          return;
        }

        this.error.set(this.errorMessage(error));

        if (error.status === 404 || error.status === 409) {
          this.api.refreshProducts();
          this.checkProducts();
        }
      },
    });
  }

  private refreshAfterAbandon(): void {
    this.api.refreshProducts();
    this.checkProducts();
  }

  private checkProducts(): void {
    this.api.getProducts().subscribe({
      next: (products) => {
        const variants = new Map(products.flatMap((product) =>
          product.variants.map((variant) => [variant.id, { product, variant }] as const)));
        const unavailable = new Set<string>();

        // Prices follow the shop, the cart could be days old.
        this.cart.items.update((items) => items.map((item) => {
          const current = variants.get(item.variantId);
          if (!current?.variant.inStock) unavailable.add(item.variantId);
          return current ? { ...item, price: current.product.price } : item;
        }));

        this.unavailable.set(unavailable);
      },
    });
  }

  private loadMap(): void {
    this.mapLoaded = true;

    (window as any)._bn_map_widget_config = {
      autoclose: false,
      autoshow: true,
      partnerId: Number(this.settings()?.boxNowPartnerId),
      parentElement: '#boxnowmap',
      afterSelect: (selected: BoxNowSelection) => this.zone.run(() => {
        this.cart.locker.set({
          id: String(selected.boxnowLockerId),
          address: selected.boxnowLockerAddressLine1,
          postalCode: selected.boxnowLockerPostalCode,
        });
        this.choosingLocker.set(false);
      }),
    };

    // A new script element runs the widget again for the new map element.
    document.querySelectorAll(`script[src="${BoxNowScript}"]`).forEach((x) => x.remove());
    const script = document.createElement('script');
    script.src = BoxNowScript;
    script.async = true;
    document.head.appendChild(script);
  }

  private errorMessage(error: HttpErrorResponse): string {
    switch (error.status) {
      case 409:
        return 'Nekih proizvoda više nema dovoljno na zalihi. Smanjite količinu ili ih uklonite iz košarice.';
      case 404:
        return 'Neki proizvod iz košarice više nije u ponudi. Uklonite ga pa pokušajte ponovno.';
      case 429:
        return 'Previše pokušaja. Pričekajte nekoliko minuta pa pokušajte ponovno.';
      case 503:
        return 'Plaćanje trenutno nije dostupno. Pokušajte ponovno kasnije.';
      default:
        return 'Plaćanje se nije moglo pokrenuti. Provjerite internetsku vezu i pokušajte ponovno.';
    }
  }
}
