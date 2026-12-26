import { AfterViewChecked, Component, HostListener, NgZone, OnDestroy, computed, effect, signal, untracked } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { ShopApiService } from '../../core/shop-api.service';
import { CartService, MaxQuantity } from '../../core/cart.service';
import { CartItem, PromoCheck, ShopSettings, clientUnitDiscount, formatPrice } from '../../core/models';
import { AccountService } from '../../core/account.service';
import { SeoService } from '../../core/seo.service';

const BoxNowScript = 'https://widget-cdn.boxnow.hr/map-widget/client/v5.js';
// A saved promo code that couldn't be checked is tried again after 3, 6 and 9 seconds.
const PromoRetries = 3;
const PromoRetryMs = 3000;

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
  private promoRequest?: Subscription;
  private promoRetry?: ReturnType<typeof setTimeout>;
  private promoRetries = 0;

  constructor(public api: ShopApiService, public cart: CartService, public account: AccountService,
              private zone: NgZone, seo: SeoService, route: ActivatedRoute, router: Router) {
    seo.set({ title: 'Košarica', path: '/kosarica', noindex: true });
    api.getSettings().subscribe({ next: (settings) => this.settings.set(settings) });
    this.choosingLocker.set(!cart.locker());

    // Stripe sends a customer who didn't pay back here with ?odustao=<order>: the pieces the
    // checkout held are given back first, so the stock shown (and a new checkout) counts them.
    // The browser's Back button skips that address, so the checkout this tab opened counts the same.
    const abandoned = route.snapshot.queryParamMap.get('odustao');
    const pending = cart.takePendingCheckout();
    if (abandoned) router.navigate([], { queryParams: {}, replaceUrl: true });
    if (abandoned || pending) this.abandon(abandoned ?? pending!);
    else this.checkProducts();

    // Who is logged in may not have loaded when the site opened: without it the member discount is missing here.
    account.ensureMe();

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
    if (code) {
      this.promoRetries = 0;
      this.checkPromo(code, false);
    }
  }

  removePromo(): void {
    this.promoRequest?.unsubscribe();
    clearTimeout(this.promoRetry);
    this.checkingPromo.set(false);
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
    // Only the newest check counts: an older answer is for products no longer in the cart.
    this.promoRequest?.unsubscribe();
    clearTimeout(this.promoRetry);
    this.checkingPromo.set(true);
    this.promoError.set(null);
    const checkedFor = this.variantKey();

    this.promoRequest = this.api.checkPromo(code, this.cart.items()).subscribe({
      next: (promo) => {
        this.checkingPromo.set(false);
        this.promoRetries = 0;
        this.promo.set({ ...promo, checkedFor });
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
        const invalid = errorCode === '1304' || errorCode === '1305';
        if (!silent || invalid) this.cart.promoCode.set(null);
        if (silent) this.promoInput.set(code);
        // A saved code is checked again a few times on its own, so its discount shows once the shop answers.
        if (silent && !invalid && this.promoRetries < PromoRetries) {
          this.promoRetry = setTimeout(() => {
            this.promoRetries++;
            if (this.cart.promoCode() === code && this.cart.items().length > 0) this.checkPromo(code, true);
          }, PromoRetryMs * (this.promoRetries + 1));
        }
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
    clearTimeout(this.promoRetry);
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

  // Back from Stripe with the browser keeping the page as it was: "Otvaram plaćanje…" would stay on
  // and the checkout would still hold its pieces.
  @HostListener('window:pageshow', ['$event'])
  onPageShow(event: PageTransitionEvent): void {
    if (!event.persisted) return;
    this.paying.set(false);
    const pending = this.cart.takePendingCheckout();
    if (pending) this.abandon(pending);
  }

  private abandon(orderId: string): void {
    this.api.abandonCheckout(orderId).subscribe({
      next: () => this.refreshAfterAbandon(),
      error: () => this.refreshAfterAbandon(),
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

  // On a phone the summary is below the map: after the locker is picked, go on to paying.
  private showSummaryOnPhone(): void {
    if (window.matchMedia('(min-width: 900px)').matches) return;
    setTimeout(() => {
      const summary = document.getElementById('summary');
      summary?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      summary?.focus({ preventScroll: true });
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
        this.showSummaryOnPhone();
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
