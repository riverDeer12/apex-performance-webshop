import { Injectable, computed, effect, signal } from "@angular/core";
import { CartItem, Locker } from "./models";

const CartKey = "apex-shop-cart";
const LockerKey = "apex-shop-locker";
const PromoKey = "apex-shop-promo";
const CheckoutKey = "apex-shop-checkout";
const PendingKey = "apex-shop-pending-checkout";
export const MaxQuantity = 20;

function read<T>(key: string, fallback: T): T {
    try {
        const value = localStorage.getItem(key);
        return value ? (JSON.parse(value) as T) : fallback;
    } catch {
        return fallback;
    }
}

function write(key: string, value: unknown): void {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Private mode or full storage: the cart lives until the page is closed.
    }
}

/**
 * Cart and the chosen BoxNow locker, kept in the browser so they survive
 * reloads and the trip to Stripe Checkout and back.
 */
@Injectable({ providedIn: "root" })
export class CartService {
    readonly items = signal<CartItem[]>(read<CartItem[]>(CartKey, []));
    readonly locker = signal<Locker | null>(read<Locker | null>(LockerKey, null));
    // Promo code the customer applied, checked again in the cart and at checkout.
    readonly promoCode = signal<string | null>(read<string | null>(PromoKey, null));

    // Panel that shows what was just added, with the way to the cart.
    readonly drawerOpen = signal(false);
    readonly lastAdded = signal<CartItem | null>(null);

    readonly count = computed(() => this.items().reduce((sum, x) => sum + x.quantity, 0));
    readonly subtotal = computed(() => this.items().reduce((sum, x) => sum + x.price * x.quantity, 0));

    constructor() {
        effect(() => write(CartKey, this.items()));
        effect(() => write(LockerKey, this.locker()));
        effect(() => write(PromoKey, this.promoCode()));
    }

    add(item: Omit<CartItem, "quantity">, quantity: number): void {
        const existing = this.items().find((x) => x.variantId === item.variantId);

        if (existing) this.setQuantity(item.variantId, existing.quantity + quantity);
        else this.items.update((items) => [...items, { ...item, quantity: Math.min(quantity, MaxQuantity) }]);

        this.lastAdded.set({ ...item, quantity });
        this.drawerOpen.set(true);
    }

    setQuantity(variantId: string, quantity: number): void {
        if (quantity < 1) {
            this.remove(variantId);
            return;
        }

        this.items.update((items) =>
            items.map((x) => (x.variantId === variantId ? { ...x, quantity: Math.min(quantity, MaxQuantity) } : x)));
    }

    remove(variantId: string): void {
        this.items.update((items) => items.filter((x) => x.variantId !== variantId));
    }

    // The cart is emptied when the order paid for with it comes back paid, not when any paid order is opened
    // again (from the browser history, say). Written right away: the page is left for Stripe next.
    startCheckout(orderId: string): void {
        write(CheckoutKey, orderId);
        // Also kept for this tab only: back in its cart without paying, the checkout gives its pieces back.
        // Another tab's cart must not, its customer may be paying right now.
        try {
            sessionStorage.setItem(PendingKey, orderId);
        } catch {
            // Without it only Stripe's own way back gives the pieces back.
        }
    }

    // The checkout this tab went to Stripe with and didn't finish, read once.
    takePendingCheckout(): string | null {
        try {
            const orderId = sessionStorage.getItem(PendingKey);
            sessionStorage.removeItem(PendingKey);
            return orderId;
        } catch {
            return null;
        }
    }

    // Stripe sent the customer to the order's page: the payment went through, the checkout is not given back.
    returnedFromStripe(orderId: string): void {
        try {
            if (sessionStorage.getItem(PendingKey) === orderId) sessionStorage.removeItem(PendingKey);
        } catch {
            // Nothing kept, nothing to forget.
        }
    }

    paid(orderId: string): void {
        if (read<string | null>(CheckoutKey, null) !== orderId) return;
        write(CheckoutKey, null);
        this.clear();
    }

    clear(): void {
        this.items.set([]);
        this.promoCode.set(null);
    }
}
