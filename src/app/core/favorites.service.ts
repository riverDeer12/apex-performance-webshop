import { Injectable, computed, effect, signal, untracked } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../../environments/environment";
import { AccountService } from "./account.service";
import { ShopApiService } from "./shop-api.service";

// Favorite product with the size and color picked when it was marked, if any.
export interface FavoriteItem {
    productId: string;
    size: string | null;
    color: string | null;
}

const StorageKey = "apex-shop-favorites";
const Max = 100;

// Kept in the browser; earlier versions kept only the product ids.
function storedFavorites() {
    let initial: FavoriteItem[] = [];
    try {
        const value = JSON.parse(localStorage.getItem(StorageKey) ?? "[]");
        if (Array.isArray(value)) {
            initial = value
                .map((x): FavoriteItem | null => typeof x === "string"
                    ? { productId: x, size: null, color: null }
                    : x && typeof x.productId === "string"
                        ? { productId: x.productId, size: x.size ?? null, color: x.color ?? null }
                        : null)
                .filter((x): x is FavoriteItem => !!x)
                .slice(0, Max);
        }
    } catch {
        // Unreadable value, start empty.
    }

    const items = signal<FavoriteItem[]>(initial);
    effect(() => {
        try {
            localStorage.setItem(StorageKey, JSON.stringify(items()));
        } catch {
            // Not saved, still works on this page.
        }
    });
    return items;
}

/**
 * Products marked with the heart, with the size and color picked then. Visitors
 * keep them in the browser; logged in members have them on their account, the
 * same on every device. Logging in moves the browser's favorites to the account,
 * logging out empties the list here.
 */
@Injectable({ providedIn: "root" })
export class FavoritesService {
    private readonly local = storedFavorites();
    // Saved on the account of the logged in member, null until loaded.
    private readonly saved = signal<FavoriteItem[] | null>(null);
    // Changes made while the account's list was loading, sent once it is there.
    private readonly waiting = new Map<string, { item: FavoriteItem | null; send: () => Observable<unknown> }>();

    readonly items = computed(() => (this.account.isLoggedIn() ? (this.saved() ?? []) : this.local()));
    readonly ids = computed(() => this.items().map((x) => x.productId));
    readonly count = computed(() => this.items().length);

    private readonly url = environment.apiUrl + "/shop/favorites";

    constructor(private http: HttpClient, private account: AccountService, private api: ShopApiService) {
        effect(() => {
            if (this.account.isLoggedIn()) untracked(() => this.loadSaved());
            else {
                this.saved.set(null);
                this.waiting.clear();
            }
        });
    }

    has(productId: string): boolean {
        return this.ids().includes(productId);
    }

    item(productId: string): FavoriteItem | undefined {
        return this.items().find((x) => x.productId === productId);
    }

    toggle(product: { id: string; slug: string }, size: string | null = null, color: string | null = null): void {
        if (this.has(product.id)) this.remove(product.id);
        else this.save(product, size, color);
    }

    /** Marks the product, or changes the size and color of a marked one. */
    save(product: { id: string; slug: string }, size: string | null, color: string | null): void {
        const existing = this.item(product.id);
        if (existing && existing.size === size && existing.color === color) return;
        // Counted like a page view: only the product and the day, nothing about the visitor.
        if (!existing) this.api.countVisit("/favorit/" + product.slug);

        const item: FavoriteItem = { productId: product.id, size, color };
        const put = (items: FavoriteItem[]) => existing
            ? items.map((x) => (x.productId === product.id ? item : x))
            : [item, ...items].slice(0, Max);

        if (!this.account.isLoggedIn()) {
            this.local.update(put);
            return;
        }

        this.change(product.id, item, () => this.http.put(`${this.url}/${product.id}`, { size, color }));
    }

    remove(productId: string): void {
        if (!this.account.isLoggedIn()) {
            this.local.update((items) => items.filter((x) => x.productId !== productId));
            return;
        }

        this.change(productId, null, () => this.http.delete(`${this.url}/${productId}`));
    }

    // Shown right away. While the account's list is still loading the change waits and goes out after it,
    // so the loaded list doesn't wipe it. A change the account refused puts back only that product, not
    // the list as it was, which would also undo other changes made meanwhile.
    private change(productId: string, item: FavoriteItem | null, send: () => Observable<unknown>): void {
        if (this.saved() === null) {
            this.waiting.set(productId, { item, send });
            return;
        }

        const previous = this.saved()!.find((x) => x.productId === productId) ?? null;
        this.saved.update((items) => withItem(items!, productId, item));
        send().subscribe({
            error: () => this.saved.update((items) => {
                if (!items) return items;
                const current = items.find((x) => x.productId === productId) ?? null;
                // Changed again since: that newer change stands.
                return sameItem(current, item) ? withItem(items, productId, previous) : items;
            }),
        });
    }

    private loadSaved(): void {
        const local = this.local();
        const request = local.length
            ? this.http.post<FavoriteItem[]>(this.url + "/merge", { items: local })
            : this.http.get<FavoriteItem[]>(this.url);

        request.subscribe({
            next: (items) => {
                this.saved.set(items.map((x) => ({ productId: x.productId, size: x.size ?? null, color: x.color ?? null })));
                // On the account now; the browser's copy would show up again after logging out.
                if (local.length) this.local.set([]);
                this.sendWaiting();
            },
            error: () => {
                this.saved.set([]);
                this.sendWaiting();
            },
        });
    }

    private sendWaiting(): void {
        const waiting = [...this.waiting.entries()];
        this.waiting.clear();
        for (const [productId, change] of waiting) this.change(productId, change.item, change.send);
    }
}

// The list with the product's entry put in (first when new), changed or taken out.
function withItem(items: FavoriteItem[], productId: string, item: FavoriteItem | null): FavoriteItem[] {
    if (!item) return items.filter((x) => x.productId !== productId);
    return items.some((x) => x.productId === productId)
        ? items.map((x) => (x.productId === productId ? item : x))
        : [item, ...items].slice(0, Max);
}

const sameItem = (a: FavoriteItem | null, b: FavoriteItem | null) =>
    a === b || (!!a && !!b && a.productId === b.productId && a.size === b.size && a.color === b.color);
