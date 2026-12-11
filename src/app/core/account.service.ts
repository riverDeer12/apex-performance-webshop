import { Injectable, computed, effect, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, catchError, finalize, retry, switchMap, tap, throwError, timer } from "rxjs";
import { environment } from "../../environments/environment";
import { ShopMe } from "./models";
import { TokenStore } from "./token.store";

/**
 * Login to the shop with the account of the Apex Performance app. The shop
 * has its own session on the API, so it doesn't log anyone out of the app.
 */
@Injectable({ providedIn: "root" })
export class AccountService {
    readonly me = signal<ShopMe | null>(null);

    readonly token = computed(() => this.tokens.token());
    readonly isLoggedIn = computed(() => !!this.tokens.token());
    // Client discount the logged user gets, 0 for everyone else.
    readonly clientDiscount = computed(() => (this.me()?.isClient ? this.me()!.clientDiscountPercent : 0));

    private readonly url = environment.apiUrl;
    private loadingMe = false;

    constructor(private http: HttpClient, private tokens: TokenStore) {
        // Who is logged in is read again after a reload; a session that ended forgets them.
        effect(() => {
            if (!this.tokens.token()) this.me.set(null);
        });

        this.ensureMe();
    }

    // Loads who is logged in when that is missing: at the start, and again on pages that show member prices,
    // so a failed first try (no network, the shop restarting) doesn't leave the token without the discount.
    // A 401 logs out in the interceptor; other errors are tried twice more, a few seconds apart.
    ensureMe(): void {
        if (!this.tokens.token() || this.me() || this.loadingMe) return;
        this.loadingMe = true;
        this.loadMe().pipe(
            retry({ count: 2, delay: (error) => (error?.status === 401 ? throwError(() => error) : timer(3000)) }),
            finalize(() => (this.loadingMe = false)),
        ).subscribe({ error: () => {} });
    }

    login(username: string, password: string): Observable<ShopMe> {
        return this.http.post<{ token: string }>(this.url + "/shop/login", { username, password }).pipe(
            tap((response) => this.tokens.set(response.token)),
            // The interceptor sends the new token from here on.
            switchMap(() => this.loadMe()),
            // Without the member's data the login didn't happen: a token kept here would get the member's
            // discount at checkout while the cart shows the price without it.
            catchError((error) => {
                this.clear();
                return throwError(() => error);
            }),
        );
    }

    loadMe(): Observable<ShopMe> {
        return this.http.get<ShopMe>(this.url + "/shop/me").pipe(tap((me) => this.me.set(me)));
    }

    logout(): void {
        if (this.tokens.token()) this.http.post(this.url + "/authentication/logout", {}).subscribe({ error: () => {} });
        // Cleared right away, the request above already has the token.
        this.clear();
    }

    clear(): void {
        this.tokens.set(null);
        this.me.set(null);
    }
}
