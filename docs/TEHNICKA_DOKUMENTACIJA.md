# Apex Performance Shop – tehnička dokumentacija

Dokument opisuje webshop Apex Performance (Angular 19) na grani `test`, njegov dio u ASP.NET API-ju
(`apex-performance/src/ApexPerformance.API/Features/Shop`) i administraciju trgovine u admin aplikaciji
(`apex-performance-web/src/app/features/shop`). Sve je napisano na temelju koda; ono što iz koda nije
jasno izostavljeno je.

## Sadržaj

1. [Pregled](#1-pregled)
2. [Arhitektura](#2-arhitektura)
3. [Stranice i komponente](#3-stranice-i-komponente)
4. [Komunikacija s API-jem](#4-komunikacija-s-api-jem)
5. [Administracija trgovine](#5-administracija-trgovine)
6. [Okruženja i build](#6-okruženja-i-build)
7. [Deploy](#7-deploy)
8. [SEO i pristupačnost](#8-seo-i-pristupačnost)
9. [Testovi](#9-testovi)
10. [Poznata ograničenja i nalazi](#10-poznata-ograničenja-i-nalazi)

---

## 1. Pregled

### Namjena

Webshop studija Apex Performance za prodaju odjeće i opreme. Kupac pregledava katalog, bira veličinu i
boju, odabire BoxNow paketomat na karti i plaća karticom preko Stripe Checkouta. Fiskalizirani račun
izdaje eRačuni iz Stripe plaćanja, a paket se automatski prijavljuje BoxNowu. Prijava je moguća računom
aplikacije Apex Performance; klijenti studija tada dobivaju popust za članove.

### Adrese

| Okruženje | Shop | API koji shop koristi |
|---|---|---|
| Produkcija | https://shop.apex-performance.fit | `https://apex-performance.fit/api` |
| Test | https://test.shop.apex-performance.fit | `https://test.apex-performance.fit/api` |
| Lokalno (`npm start`) | http://localhost:4200 | `https://test.apex-performance.fit/api` |

Grana `production` trenutačno prikazuje samo stranicu „uskoro”; sav kod shopa je na grani `test`.

### Tehnologije (iz `package.json`)

| Paket | Verzija |
|---|---|
| `@angular/core`, `common`, `compiler`, `forms`, `platform-browser`, `platform-browser-dynamic`, `router` | `^19.2.0` |
| `@angular/cli`, `@angular-devkit/build-angular` | `^19.2.27` |
| `@angular/compiler-cli` | `^19.2.0` |
| `typescript` | `~5.7.2` |
| `rxjs` | `~7.8.0` |
| `zone.js` | `~0.15.0` |
| `tslib` | `^2.3.0` |
| `@fontsource/lato`, `@fontsource/michroma` | `^5.3.0` |
| `karma` / `karma-chrome-launcher` / `karma-coverage` / `karma-jasmine` / `karma-jasmine-html-reporter` | `~6.4.0` / `~3.2.0` / `~2.2.0` / `~5.1.0` / `~2.1.0` |
| `jasmine-core` / `@types/jasmine` | `~5.6.0` / `~5.1.0` |

Nema UI biblioteke ni biblioteke za stanje: komponente su standalone, stanje je u Angular signalima,
stilovi su ručno pisani SCSS. Fontovi (Lato, Michroma) dolaze iz `node_modules/@fontsource` preko
`angular.json` → `styles`. Build koristi `@angular-devkit/build-angular:application` (esbuild).

### Struktura repozitorija

| Putanja | Sadržaj |
|---|---|
| `src/main.ts`, `src/app/app.config.ts` | Pokretanje aplikacije i provideri |
| `src/app/app.routes.ts` | Tablica ruta |
| `src/app/app.component.*` | Okvir stranice: TEST traka, zaglavlje, podnožje, brojanje posjeta |
| `src/app/core/` | Servisi, modeli i čista logika (košarica, katalog, favoriti, prijava, API, SEO) |
| `src/app/pages/` | Stranice (po jedna mapa po ruti) |
| `src/app/components/` | Zajedničke komponente (kartica proizvoda, ladica košarice, pretraga…) |
| `src/environments/` | `environment.ts`, `environment.test.ts`, `environment.production.ts` |
| `src/index.html` | Meta oznake, Open Graph, splash video |
| `src/styles.scss` | Globalni stilovi i CSS varijable |
| `public/` | `logo.png`, `boxnow.png`, `favicon.ico`, `splash.mp4` |
| `deploy/test/`, `deploy/production/` | `web.config` i `robots.txt` koji se kopiraju u korijen builda |
| `.github/workflows/` | `deploy-test.yml`, `deploy-production.yml` |
| `angular.json`, `tsconfig*.json` | Konfiguracija builda i testova |

---

## 2. Arhitektura

### Pokretanje

`src/main.ts` poziva `bootstrapApplication(AppComponent, appConfig)` (bez NgModule-a).
`src/app/app.config.ts` registrira:

| Provider | Namjena |
|---|---|
| `provideZoneChangeDetection({ eventCoalescing: true })` | Zone.js detekcija promjena sa spajanjem događaja |
| `provideHttpClient(withFetch(), withInterceptors([authInterceptor]))` | HTTP preko Fetch API-ja, uz interceptor za token |
| `provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }))` | Rute; pri navigaciji vraća se pozicija skrolanja |

`AppComponent` sluša `NavigationEnd` i za svaku navigaciju zove `ShopApiService.countVisit(urlAfterRedirects)`.
Prikazuje TEST traku kad je `environment.isTest`, zaglavlje (pretraga, favoriti s brojem, račun, košarica s brojem),
`<router-outlet>`, `app-cart-drawer`, `app-service-band` i podnožje s pravnim poveznicama i poveznicom na kontakt.

### Tablica ruta (`app.routes.ts`)

| Putanja | Komponenta | Napomena |
|---|---|---|
| `''` | `HomeComponent` | Katalog; `title: 'Apex Performance Shop'` |
| `proizvod/:slug` | `ProductComponent` | Naslov postavlja `SeoService` |
| `kosarica` | `CartComponent` | Košarica, paketomat, plaćanje |
| `narudzba/:id` | `OrderComponent` | Povratak iz Stripe Checkouta (`?session_id=...`) |
| `prijava` | `LoginComponent` | Prijava; podržava `?povratak=/putanja` |
| `favoriti` | `FavoritesComponent` | Favoriti |
| `moje-narudzbe` | `MyOrdersComponent` | Samo za prijavljene (provjera u konstruktoru, ne guard) |
| `kontakt` | `ContactComponent` | Kontakt obrazac; podržava `?narudzba=AP-...` |
| `uvjeti-kupnje` | `LegalComponent` | `data: { page: 'terms' }` |
| `povrat-i-reklamacije` | `LegalComponent` | `data: { page: 'returns' }` |
| `privatnost` | `LegalComponent` | `data: { page: 'privacy' }` |
| `**` | `NotFoundComponent` | Stranica nije pronađena |

Sve rute učitavaju se odmah (nema lazy loadinga) i nema guardova.

### Servisi i pomoćni moduli u `src/app/core`

| Datoteka | Što radi |
|---|---|
| `shop-api.service.ts` (`ShopApiService`) | Svi pozivi na `{apiUrl}/shop/...`. `getProducts()` i `getSettings()` keširaju odgovor (`shareReplay(1)`) za cijeli posjet; `refreshProducts()` briše keš proizvoda (nakon neuspjelog ili uspješnog plaćanja). Gradi adrese slika (`imageUrl`) i stranice za dijeljenje (`shareUrl`). `countVisit()` šalje posjet i guta greške. |
| `cart.service.ts` (`CartService`) | Stavke košarice, odabrani paketomat i promo kod kao signali, spremaju se u `localStorage` preko `effect`. `count`, `subtotal` su `computed`. `MaxQuantity = 20` po stavci. Upravlja i ladicom (`drawerOpen`, `lastAdded`). `clear()` briše stavke i promo kod, paketomat ostaje. |
| `catalog.ts` | Čiste funkcije kataloga: `normalize` (bez dijakritika, „đ” → „d”), `matches` (pretraga, kategorija, spol, cijena, ključne riječi po grupama, boja/veličina/zaliha po varijanti), `facet` (vrijednosti filtra s brojem pogodaka), `compareSizes`, `sizeKind`, `colorHexes`/`swatchBackground` (hrvatski i engleski nazivi boja → hex), `suggestions` (do 8 prijedloga „složi outfit”: najprije povezani proizvodi iz administracije, zatim po boji i ključnim riječima iz drugih kategorija). Grupe ključnih riječi: `materijal`, `kolekcija`, `aktivnost`, `sezona` i bez grupe. |
| `favorites.service.ts` (`FavoritesService`) | Favoriti s odabranom veličinom i bojom (`FavoriteItem`). Neprijavljeni: `localStorage`. Prijavljeni: na računu (`/shop/favorites`), s optimističnim ažuriranjem i vraćanjem pri grešci. Pri prijavi lokalni favoriti se spajaju na račun (`/merge`) i brišu iz preglednika. Najviše 100. Novi favorit broji se kao posjet `/favorit/{slug}`. |
| `recently-viewed.service.ts` (`RecentlyViewedService`) | Zadnjih 12 otvorenih proizvoda (id-jevi), najnoviji prvi. |
| `browser-list.ts` | `storedIds(key, max)`: signal s listom id-jeva koji se sprema u `localStorage`. Koristi ga samo `RecentlyViewedService`. |
| `token.store.ts` (`TokenStore`) | JWT shopa u signalu i u `localStorage`. Odvojen od `AccountService` da interceptor ne ovisi o `HttpClient`. |
| `account.service.ts` (`AccountService`) | `login()` → `POST /shop/login`, spremi token, zatim `GET /shop/me`. `me`, `isLoggedIn`, `clientDiscount` (postotak samo za klijente). `logout()` → `POST /authentication/logout` i brisanje tokena. Nakon reloada ponovno učitava `me`. |
| `auth.interceptor.ts` (`authInterceptor`) | Dodaje `Authorization: Bearer <token>` samo zahtjevima čiji URL počinje s `environment.apiUrl`. Na odgovor 401 briše token (odjava). |
| `seo.service.ts` (`SeoService`) | Postavlja naslov, `description`, `og:title`, `og:description`, `og:url`, `<link rel="canonical">` i JSON-LD skriptu (`#page-json-ld`). |
| `models.ts` | Sučelja (`Product`, `Variant`, `ShopSettings`, `ShopMe`, `CartItem`, `Locker`, `PromoCheck`, `Order`, `OrderStatus`) i pomoćne funkcije `variantName`, `formatPrice` (`hr-HR`, „12,50 €”), `clientUnitDiscount` (zaokruženo na cente kao na API-ju), `discountLabel`. |

### Gdje se čuva stanje

Nema kolačića. Sve što preživi reload je u `localStorage` (ili `sessionStorage`); svako čitanje i pisanje
je u `try/catch`, pa shop radi i u privatnom načinu (stanje tada traje dok je stranica otvorena).

| Ključ | Spremište | Sadržaj | Tko piše |
|---|---|---|---|
| `apex-shop-cart` | localStorage | `CartItem[]` (varijanta, naziv, cijena, slika, količina) | `CartService` |
| `apex-shop-locker` | localStorage | Odabrani BoxNow paketomat (`id`, `address`, `postalCode`) | `CartService` |
| `apex-shop-promo` | localStorage | Primijenjeni promo kod | `CartService` |
| `apex-shop-token` | localStorage | JWT sesije shopa | `TokenStore` |
| `apex-shop-favorites` | localStorage | `FavoriteItem[]` neprijavljenog posjetitelja (stari format: samo id-jevi, čita se i dalje) | `FavoritesService` |
| `apex-shop-recent` | localStorage | Id-jevi nedavno pregledanih proizvoda | `RecentlyViewedService` (`storedIds`) |
| `apex-shop-filters-hidden` | localStorage | `'1'`/`'0'`, skriven stupac filtara na širokim ekranima | `HomeComponent` |
| `apex-splash` | sessionStorage | Splash video već prikazan u ovom posjetu | skripta u `index.html` |

Filteri, sortiranje i broj prikazanih proizvoda kataloga drže se u adresi (query parametri), ne u spremištu.

---

## 3. Stranice i komponente

### Stranice (`src/app/pages`)

| Komponenta | Ruta | Što radi |
|---|---|---|
| `HomeComponent` | `/` | Katalog: hero s prvim proizvodima na zalihi, odabir spola (Žene/Muškarci), filtri (kategorija, boja, veličina po vrstama, ključne riječi po grupama, raspon cijene, „na zalihi”), uklonjivi čipovi aktivnih filtara, sortiranje (`preporuceno`, `cijena-rastuce`, `cijena-padajuce`, `najnovije`), 24 proizvoda po stranici uz „Prikaži još”, nedavno pregledani. Stanje je u adresi: `trazi`, `za`, `kategorija`, `boja`, `velicina`, `oznaka`, `cijena` (`10-50`), `dostupno`, `sort`, `prikazano`. Prikazuje ponudu popusta za članove neprijavljenima. |
| `ProductComponent` | `/proizvod/:slug` | Galerija, odabir veličine i boje (dostupnost po kombinaciji), količina do 20, dodavanje u košaricu, cijena za članove, oznaka „zadnji komadi” (`fewLeft`), tablica veličina, favorit (pamti veličinu i boju), „javi mi kad stigne” za rasprodanu varijantu, dijeljenje (Web Share API ili kopiranje poveznice na `/shop/share/{slug}`), prijedlozi i nedavno pregledani, ljepljiva traka s cijenom na mobitelu. Postavlja SEO i JSON-LD (`Product`, `BreadcrumbList`). |
| `CartComponent` | `/kosarica` | Stavke i količine, provjera cijena i zalihe pri otvaranju (cijene se usklađuju s katalogom), promo kod (provjera na API-ju, ponovna provjera kad se promijene proizvodi), popust za članove (po komadu vrijedi veći od promo i članskog), dostava i prag besplatne dostave, BoxNow karta, prihvat uvjeta, gumb za plaćanje → preusmjeravanje na Stripe Checkout. Prevodi greške API-ja (404, 409, 429, 503, kodovi `1304`/`1305`). |
| `OrderComponent` | `/narudzba/:id` | Stranica povratka sa Stripea. Dohvaća narudžbu s `session_id`; dok je `Pending` ponavlja svakih 2 s, najviše 10 puta. Kad je `Paid` ili `Shipped`, prazni košaricu i osvježava keš proizvoda. |
| `LoginComponent` | `/prijava` | Prijava korisničkim imenom ili e-mailom aplikacije. Nakon prijave vraća na `?povratak` (samo relativne putanje shopa). Prikazuje postotak popusta za članove. |
| `MyOrdersComponent` | `/moje-narudzbe` | Narudžbe prijavljenog korisnika sa statusom, popustom i BoxNow brojem pošiljke; odjava. Neprijavljene preusmjerava na `/prijava?povratak=/moje-narudzbe`. |
| `FavoritesComponent` | `/favoriti` | Mreža favorita s karticama proizvoda i spremljenom veličinom/bojom; proizvodi kojih više nema se preskaču. Predložak je inline. |
| `ContactComponent` | `/kontakt` | Obrazac (ime, e-mail, broj narudžbe, poruka) sa skrivenim poljem `website` protiv spama. Prijavljenima popunjava ime i e-mail. Stanja: slanje, poslano, greška, previše pokušaja (429). |
| `LegalComponent` | `/uvjeti-kupnje`, `/povrat-i-reklamacije`, `/privatnost` | Opći uvjeti, povrat (obrazac za jednostrani raskid, ispis) i privatnost. Cijene dostave dolaze iz postavki. Na testu označava tekstove kao nacrt. Datum ažuriranja je zakucan u komponenti (`updated`). |
| `NotFoundComponent` | `**` | Poruka i povratak u shop. Predložak je inline. |

### Komponente (`src/app/components`)

| Komponenta | Gdje se koristi | Što radi |
|---|---|---|
| `AnnouncementBarComponent` | `AppComponent` | Traka iznad zaglavlja s porukama koje se izmjenjuju (5 s, 8 s uz smanjeno kretanje; pauza na hover): besplatna dostava, popust za članove, BoxNow, povrat u 14 dana. |
| `HeaderSearchComponent` | `AppComponent` | Pretraga u zaglavlju: učitava katalog tek pri fokusu, prikazuje do 6 pogodaka (combobox/listbox, strelice, Escape), Enter vodi na `/?trazi=...`. Na mobitelu se otvara ikonom. |
| `CartDrawerComponent` | `AppComponent` | Ladica s desne strane nakon dodavanja: dodani proizvod, ukupno, napredak do besplatne dostave (bez popusta). Zatvara se na navigaciju i Escape. |
| `ServiceBandComponent` | `AppComponent` | Traka iznad podnožja: dostava (cijena i prag iz postavki), povrat u 14 dana, plaćanje karticom. |
| `ProductCardComponent` | `HomeComponent`, `ProductComponent`, `FavoritesComponent` | Kartica proizvoda: slika, oznaka „Novo” (30 dana), uzorci boja (do 5), cijena i cijena za članove, srce, brzi odabir veličine koji odmah dodaje u košaricu. Ulazi: `product` (obavezan), `picked` (veličina/boja favorita). |
| `SizeGuideComponent` | `ProductComponent` | Modal s tablicom veličina (gornji dijelovi, donji dijelovi, obuća, čarape) prema kategoriji i nazivu; za brojčane veličine dodaje stupac prema spolu. Ulazi `category`, `name`, `sizes`, `gender`; izlaz `closed`. |

---

## 4. Komunikacija s API-jem

Svi endpointi su FastEndpoints klase u `Features/Shop`. Rute su u kodu zapisane kao `api/shop/...`;
shop ih zove preko `environment.apiUrl` (koji već završava na `/api`). Mapa `Features/Payments`
(`CreatePayment`, `CreateReVivPlusPayment`, `GetCheckoutSession`) i `Features/ShippingProviders/BoxNow/CreateReVivPlusOrder.cs`
pripadaju drugim dijelovima sustava i **shop ih ne koristi**; shop ima vlastiti Stripe i BoxNow kod u `Features/Shop`.

### Endpointi koje shop poziva

| Metoda i ruta | Pristup | Rate limit | Pozivatelj u shopu | Što backend radi |
|---|---|---|---|---|
| `GET /api/shop/products` | anonimno | – | `ShopApiService.getProducts` | Aktivni, neobrisani proizvodi s barem jednom varijantom, poredani po `SortOrder` pa nazivu. Varijante daju samo `InStock` i `FewLeft` (≤ 3 komada), ne stvarnu zalihu. |
| `GET /api/shop/products/{slug}` | anonimno | – | `getProduct` | Jedan vidljivi proizvod; 404 ako ne postoji. |
| `GET /api/shop/images/{id}` | anonimno | – | `imageUrl` (u `<img>`) | Bajtovi slike iz baze, `Cache-Control: public, max-age=31536000, immutable`. |
| `GET /api/shop/settings` | anonimno | – | `getSettings` | `ShippingPrice`, `FreeShippingFrom`, `BoxNowPartnerId`, `ClientDiscountPercent`. |
| `POST /api/shop/promo-codes/check` | anonimno | `shop-promo-check` | `checkPromo` | Provjerava kod (`1304` nevažeći/istekao/potrošen, `1305` ne vrijedi za proizvode) i vraća popust po komadu za svaku varijantu. |
| `POST /api/shop/checkout` | anonimno (token se koristi ako postoji) | `shop-checkout` | `checkout` | Vidi „Plaćanje” niže. |
| `GET /api/shop/orders/{id}?sessionId=` | anonimno uz Stripe session id | – | `getOrder` | Narudžba se vraća samo ako `sessionId` odgovara spremljenom. Prije odgovora zove `ShopOrderService.ConfirmAsync` (provjera plaćanja kod Stripea). |
| `GET /api/shop/share/{slug}` | anonimno | – | `shareUrl` (poveznica za dijeljenje) | HTML s Open Graph oznakama, `noindex` i preusmjeravanjem na proizvod u shopu; keš 10 min. |
| `POST /api/shop/stock-alerts` | anonimno | `shop-promo-check` | `createStockAlert` | Sprema e-mail za varijantu (bez duplikata dok čeka). |
| `POST /api/shop/contact` | anonimno | `shop-contact` | `sendContact` | Šalje poruku na e-mail obavijesti shopa, `replyTo` = kupac. Ako je skriveno polje `Website` popunjeno, vraća 204 i ništa ne šalje. |
| `POST /api/shop/visits` | anonimno | `shop-visits` | `countVisit` | Uvećava brojač (dan, putanja). Vidi „Posjete”. |
| `POST /api/shop/login` | anonimno | `login` | `AccountService.login` | Prijava korisničkim imenom ili e-mailom; ukida prethodnu sesiju kanala `Shop` i stvara novu (`RememberMe`), vraća JWT. Sesije aplikacije ostaju. |
| `GET /api/shop/me` | prijavljen (bilo koja uloga) | – | `loadMe` | Ime, e-mail, `IsClient` i `ClientDiscountPercent` (0 za neklijente). |
| `GET /api/shop/my-orders` | prijavljen | – | `getMyOrders` | Do 100 narudžbi korisnika, bez `Pending`, najnovije prve. |
| `GET /api/shop/favorites` | prijavljen | – | `FavoritesService` | Favoriti računa, najnoviji prvi. |
| `PUT /api/shop/favorites/{productId}` | prijavljen | – | `FavoritesService.save` | Dodaje ili ažurira veličinu i boju; 404 za nepostojeći proizvod. |
| `DELETE /api/shop/favorites/{productId}` | prijavljen | – | `FavoritesService.remove` | Briše favorit. |
| `POST /api/shop/favorites/merge` | prijavljen | – | `FavoritesService` nakon prijave | Spaja favorite iz preglednika (do 100) s računom i vraća sve. |
| `POST /api/authentication/logout` | prijavljen | – | `AccountService.logout` | Opći endpoint aplikacije; ukida sesiju iz tokena. |

Uz to postoje endpointi koje shop ne zove izravno: `POST /api/shop/stripe/webhook` (Stripe) i
`GET /api/shop/sitemap.xml` (tražilice, iz `robots.txt`).

### Rate limit politike (`Extensions/RateLimiting.cs`)

Sve su fiksni prozor po IP adresi klijenta (IIS adresa veze, forwarded zaglavlja se ne vjeruju). Odbijeni
zahtjev dobiva 429, zaglavlje `Retry-After` i grešku `1500`.

| Politika | Dopušteno | Endpointi shopa |
|---|---|---|
| `login` | 30 / 5 min | `POST /api/shop/login` |
| `shop-checkout` | 20 / 10 min | `POST /api/shop/checkout` |
| `shop-promo-check` | 20 / 10 min | `POST /api/shop/promo-codes/check`, `POST /api/shop/stock-alerts` |
| `shop-visits` | 60 / 1 min | `POST /api/shop/visits` |
| `shop-contact` | 5 / 1 h | `POST /api/shop/contact` |

### Plaćanje (Stripe Checkout)

1. `CartComponent.pay()` šalje stavke (`variantId`, `quantity`), paketomat (`boxNowLockerId`, `boxNowLockerAddress`,
   `boxNowLockerPostalCode`) i `promoCode` na `POST /api/shop/checkout`.
2. `ShopCheckoutEndpoint`:
   - vraća 503 ako `Stripe:ApexPerformance:SecretKey` nije postavljen;
   - validacija: 1–30 stavki bez duplikata, količina 1–20, polja paketomata obavezna, kod do 40 znakova;
   - cijene i zalihu čita iz baze (nikad iz preglednika): 404 ako je varijanta uklonjena/skrivena, 409 (`1303`) ako zalihe nema dovoljno;
   - ponovno provjerava promo kod; za prijavljenog klijenta studija primjenjuje popust za članove; po komadu vrijedi veći od dva popusta, ne zbrajaju se;
   - dostava se računa na iznos nakon popusta (`ShopSettings.ShippingFor`);
   - sprema narudžbu `Pending` s brojem `AP-yyMMdd-NNNN` i `CustomerUserId` ako je korisnik prijavljen;
   - otvara Stripe Checkout sesiju (`locale: hr`, EUR, stavke s cijenom nakon popusta, dostava „BoxNow paketomat”, obavezna adresa za naplatu, telefon, `CustomerCreation = always`, istek 1 h, metapodaci narudžbe i paketomata);
   - `SuccessUrl` = `{Shop:Url}/narudzba/{id}?session_id={CHECKOUT_SESSION_ID}`, `CancelUrl` = `{Shop:Url}/kosarica`.
3. Shop preusmjerava preglednik na `checkoutUrl`.
4. Potvrda plaćanja ide kroz `ShopOrderService.ConfirmAsync`, koji pitaju tri izvora: stranica narudžbe
   (`GET /api/shop/orders/{id}`), Stripe webhook (`checkout.session.*`) i Hangfire posao `ShopOrderSyncJob`
   (svakih 5 min). Prijelaz `Pending → Paid` radi samo jedan pozivatelj (uvjetni `ExecuteUpdate`). Pri plaćanju:
   sprema podatke kupca iz Stripea, smanjuje zalihu (ako je nema dovoljno, postavlja `HasStockIssue`), bilježi
   kretanje zalihe `Sale`, zatim u pozadini šalje e-mailove (kupcu i shopu) i stvara BoxNow pošiljku. Istekla sesija → `Cancelled`.
5. `ShopStripeWebhookEndpoint` (`POST /api/shop/stripe/webhook`) provjerava potpis s `Stripe:ApexPerformance:WebhookSecret`,
   ne obrađuje isti događaj dvaput (`ShopStripeEvents`) i obrađuje još: `charge.refunded` (spremi iznos; puni povrat
   neposlane narudžbe vraća komade na zalihu, status `Refunded`), `charge.dispute.*` (status spora, e-mail shopu)
   i `radar.early_fraud_warning.created` (`HasFraudWarning`, e-mail shopu).
6. `ShopOrderSyncJob` također briše prijave „javi mi” starije od 180 dana i otkazuje narudžbe bez Stripe sesije starije od 1 dana.

### Dostava (BoxNow)

- Shop učitava BoxNow widget `https://widget-cdn.boxnow.hr/map-widget/client/v5.js` u košarici, s
  `partnerId` iz `GET /api/shop/settings` (`BoxNowPartnerId`). Odabrani paketomat sprema se u `CartService.locker`.
- `ShopSettings.BoxNow(key)` čita `BoxNow:ApexPerformance:*`; na testu i u razvoju, ako ga nema, posuđuje
  `BoxNow:ReVivPlus:*`. U produkciji nikad ne posuđuje, pa bez postavki `BoxNowPartnerId` je `null`.
- Nakon plaćanja `ShopOrderService.CreateBoxNowParcel` (Hangfire, 5 pokušaja) prijavljuje se BoxNow API-ju
  (`/api/v1/auth-sessions`), stvara pošiljku (`/api/v1/delivery-requests`, `prepaid`, telefon u E.164),
  sprema `BoxNowParcelId` i šalje naljepnicu (`label.pdf`) na e-mail obavijesti shopa.

### Promo kodovi

- Kod se normalizira (`Trim().ToUpperInvariant()`). Vrijedi ako je aktivan, neobrisan, unutar `ValidFrom`/`ValidUntil`
  i ispod `MaxUses` (broje se samo `Paid` i `Shipped` narudžbe).
- Popust je `Percent` (zaokruženo na cente) ili `Amount` po komadu, najviše cijena komada; može biti ograničen na proizvode.
- Shop pamti kod u `localStorage`, ponovno ga provjerava kad se promijeni skup proizvoda, a nevažeći kod uklanja s porukom.

### Zaliha

- Javni API ne otkriva stvarnu zalihu: samo `InStock` i `FewLeft` (1–3).
- Zaliha se ne rezervira pri checkoutu; smanjuje se tek pri potvrdi plaćanja. Prodaja „u isto vrijeme” označava se `HasStockIssue` i naglašava u e-mailu shopu.
- Svaka promjena bilježi se u `ShopStockMovements` (`ShopStock.Record`). Kad zaliha prijeđe iz 0 u pozitivno, za 1 min kreće `SendBackInStockEmails` (jedan e-mail po prijavi).

### Kontakt obrazac

Shop provjerava ime, e-mail (`\S+@\S+\.\S+`) i poruku od barem 5 znakova. API: ime do 100, e-mail do 200 i ispravan,
poruka do 4000, broj narudžbe do 40 znakova. Tekst se HTML-kodira prije slanja.

### Posjete

- `AppComponent` šalje svaku navigaciju; `ProductComponent` i `ProductCardComponent` šalju `/u-kosaricu/{slug}`, `FavoritesService` šalje `/favorit/{slug}`.
- `ShopVisitPaths.Normalize` broji samo: `/`, `/kosarica`, `/prijava`, `/moje-narudzbe`, `/uvjeti-kupnje`,
  `/povrat-i-reklamacije`, `/privatnost`, `/narudzba` (sve narudžbe zajedno) i `/(proizvod|u-kosaricu|favorit)/{slug}`. Ostalo se tiho ignorira.
- Sprema se samo (datum po hrvatskom vremenu, putanja, broj) u `ShopVisitDays`; ništa o posjetitelju.

### Korisnički računi

- Shop nema vlastitu registraciju: koristi račune aplikacije Apex Performance.
- Sesija shopa je zaseban zapis `UserSession` s kanalom `Shop`; nova prijava u shop ukida prethodnu sesiju shopa, ne i aplikacije.
- „Klijent” je korisnik povezan sa zapisom `Client`; samo on dobiva `ClientDiscountPercent`.
- Narudžba se veže na korisnika samo ako je bio prijavljen u trenutku checkouta.

---

## 5. Administracija trgovine

Admin aplikacija (`apex-performance-web`) ima modul `features/shop`, učitan lijeno na putanji `shop`
(`app.routes.ts` → `ShopRoutes`). Svaka ruta ima `roleGuard` s ulogama `SuperAdmin` i `Administrator`;
backend za sve `api/shop/admin/*` endpointe traži iste uloge (`ShopAdmin.Roles`). Svi pozivi idu kroz
`ShopService` na `{apiUrl}/shop/admin`.

| Ruta u adminu | Komponenta | Mogućnosti | API |
|---|---|---|---|
| `shop/products` | `ShopProductsComponent` | Proizvodi s varijantama (veličina, boja, zaliha), slug, kategorija, cijena, aktivnost, redoslijed, spol, ključne riječi po grupama, povezani proizvodi (do 12); slike (JPEG/PNG/WebP, do 5 MB), redoslijed i brisanje slika | `GET/POST /products`, `PUT/DELETE /products/{id}`, `POST/PUT /products/{id}/images`, `DELETE /products/{id}/images/{imageId}` |
| `shop/orders` | `ShopOrdersComponent` | Popis narudžbi; status `Paid` ↔ `Shipped` ili `Cancelled` (otkazivanje plaćene vraća komade na zalihu, novac se vraća ručno u Stripeu); prvo slanje šalje kupcu e-mail | `GET /orders`, `PUT /orders/{id}/status` |
| `shop/stock` | `ShopStockComponent` | Skladište po varijanti: zaliha, prodano u 30 dana, broj čekanja; primka (`Receipt`), otpis (`WriteOff`), inventura (`Correction`); povijest kretanja (zadnjih 200) | `GET /stock`, `POST /stock/{variantId}`, `GET /stock/{variantId}/movements` |
| `shop/promo-codes` | `ShopPromoCodesComponent` | Kodovi (3–40 znakova, `A-Z0-9_-`), postotak ili iznos, datumi, maksimalan broj korištenja, ograničenje na proizvode, broj korištenja i ukupni popust | `GET/POST /promo-codes`, `PUT/DELETE /promo-codes/{id}` |
| `shop/stats` | `ShopStatsComponent` | Posjete, pregledi proizvoda, košarica, narudžbe i prihod po danu (1–365 dana, zadano 30); po proizvodu: pregledi, prodano, dodano u košaricu i favorite, spremljeni favoriti, čekanja; lista čekanja | `GET /stats?days=` |
| `shop/settings` | `ShopSettingsComponent` | Cijena dostave, prag besplatne dostave (prazno = vrijednost sa servera), popust za članove (0–90 %), e-mail obavijesti | `GET/PUT /settings` |

Postavke iz administracije (`ShopConfig`) imaju prednost; prazne vrijednosti koriste `Shop:ShippingPrice`,
`Shop:FreeShippingFrom`, `Shop:NotificationEmail`, a zatim zadane vrijednosti u kodu (3,50 € i 50 €).

---

## 6. Okruženja i build

### Datoteke okruženja

| Datoteka | `production` | `isTest` | `siteUrl` | `apiUrl` | Koristi je |
|---|---|---|---|---|---|
| `environment.ts` | `false` | `true` | `http://localhost:4200` | `https://test.apex-performance.fit/api` | `ng serve` / `development` |
| `environment.test.ts` | `true` | `true` | `https://test.shop.apex-performance.fit` | `https://test.apex-performance.fit/api` | konfiguracija `test` |
| `environment.production.ts` | `true` | `false` | `https://shop.apex-performance.fit` | `https://apex-performance.fit/api` | konfiguracija `production` |

`siteUrl` služi za canonical, `og:url` i JSON-LD; `isTest` uključuje TEST traku i oznaku nacrta na pravnim stranicama.

### Konfiguracije (`angular.json`) i skripte

| Skripta | Naredba | Konfiguracija |
|---|---|---|
| `npm start` | `ng serve` | `development` (bez optimizacije, source mape) |
| `npm run build` | `ng build` | zadana je `production` |
| `npm run production` | `ng build --configuration production` | `production` |
| `npm run test-build` | `ng build --configuration test` | `test` |
| `npm run development` | `ng build --configuration development` | `development` |
| `npm run watch` | `ng build --watch --configuration development` | `development` |
| `npm test` | `ng test` | Karma |

`production` i `test` imaju iste budžete (početni paket upozorenje 500 kB / greška 1 MB, stil komponente
14 kB / 16 kB), `outputHashing: all`, zamjenu `environment.ts` i dodatni izvor asseta: `deploy/production`
odnosno `deploy/test` kopira se u korijen builda (`output: "/"`). Izlaz je `dist/apex-performance-webshop/browser`.
Za lokalnu provjeru koristi se `npm run test-build` da se ne dira produkcijski API.

### `deploy/<env>/`

| Datoteka | `deploy/test` | `deploy/production` |
|---|---|---|
| `web.config` | IIS URL Rewrite pravilo „Angular routes” (nepostojeće datoteke/mape → `/`) i zaglavlje `X-Robots-Tag: noindex, nofollow` | Samo pravilo „Angular routes” |
| `robots.txt` | `Disallow: /` | `Allow: /` i `Sitemap: https://apex-performance.fit/api/shop/sitemap.xml` |

`web.config` zahtijeva IIS URL Rewrite modul. Deploy zrcali build s `robocopy /MIR`, pa sve što IIS treba mora biti u `deploy/<env>/`.

### TEST oznaka i noindex

Testni shop ne smije u tražilice: ima `robots.txt` s `Disallow: /`, zaglavlje `X-Robots-Tag` i vidljivu traku
„TEST · plaćanje testnim karticama…” (`environment.isTest`). Na testu API koristi Stripe testne ključeve.

### Splash

`index.html` prikazuje video `splash.mp4` samo ako aplikacija nije iscrtana unutar 0,4 s, najviše jednom po
posjetu (`sessionStorage`), nikad uz `prefers-reduced-motion: reduce`, i najduže 4 s.

---

## 7. Deploy

### Grane i workflowi

| Workflow | Datoteka | Okidač | Okruženje | Odredište |
|---|---|---|---|---|
| Deploy to Test | `.github/workflows/deploy-test.yml` | push na `test`, `workflow_dispatch` | `test` | `test.shop.apex-performance.fit` → `C:\inetpub\wwwroot\apex-performance-webshop-test\wwwroot` |
| Deploy to Production | `.github/workflows/deploy-production.yml` | push na `production`, `workflow_dispatch` | `production` (ručno odobrenje) | `shop.apex-performance.fit` → `C:\inetpub\wwwroot\apex-performance-webshop\wwwroot` |

Oba se izvršavaju na self-hosted runneru s oznakama `[self-hosted, apex-performance-webshop]` (Windows
poslužitelj s IIS-om), s `concurrency` grupom bez prekidanja tekućeg deploya.

### Koraci

1. `actions/checkout@v4`, `actions/setup-node@v4` s Node `20.x`.
2. `npm ci`.
3. Build: `npm run test-build` ili `npm run production`.
4. `version.json` u izlazu builda (`{sha}-{vrijeme}`).
5. `robocopy <build> <wwwroot> /MIR /R:3 /W:5`; izlazni kod ≥ 8 ruši korak.
6. Provjera da je `index.html` na poslužitelju mlađi od 5 minuta.
7. Health check: 5 pokušaja, `GET /` i `GET /health-check` moraju vratiti 200 (drugi provjerava rewrite na `index.html`).

Testovi se u workflowima ne pokreću.

### IIS

Siteovi `shop.apex-performance.fit` (app pool `ApexShop`) i `test.shop.apex-performance.fit` (app pool
`ApexShopTest`) na istom poslužitelju kao aplikacija; certifikati Let's Encrypt preko win-acme.

### Tijek promjene (sažetak iz `CLAUDE.md`)

Promjena se radi na `production`, prenosi na `test` (stash → checkout `test` → pop → commit → push), čeka se
„Deploy to Test”, provjeri se stvarno na test shopu, zatim se `test` spaja u `production` i pusha. Produkcijski
deploy čeka ručno odobrenje vlasnika na GitHub okruženju `production`; status se provjerava s
`gh run view <id> --json status,conclusion`, a nakon uspjeha promjena se provjerava na produkciji.

### Prije prvog izlaska na `shop.apex-performance.fit`

Prije prvog pusha na `production` vlasnik mora potvrditi svaku stavku (ne izlazi se samostalno):

| # | Stavka |
|---|---|
| 1 | Stripe račun obrta otvoren i povezan s eRačunima; live ključ i webhook secret postavljeni na produkcijskom API-ju (`Stripe:ApexPerformance:SecretKey`, `...:WebhookSecret`). |
| 2 | Ugovor s BoxNowom i njegove postavke na produkcijskom API-ju (`BoxNow:ApexPerformance:*`). |
| 3 | Odvjetnik pregledao pravne stranice (Opći uvjeti, Povrat i reklamacije, Privatnost). |
| 4 | Knjigovođa potvrdio da obrt ima registriranu trgovinu putem interneta. |
| 5 | Proizvodi, zaliha i postavke shopa uneseni u produkcijsku administraciju (zasebna baza). |
| 6 | GitHub okruženje `production` ovog repozitorija traži odobrenje vlasnika. |

---

## 8. SEO i pristupačnost

### SEO

| Element | Gdje | Opis |
|---|---|---|
| Osnovne meta oznake | `src/index.html` | `lang="hr"`, `description`, `theme-color`, Open Graph (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:image`) |
| Naslov stranice | `app.routes.ts` (`title`) i `SeoService` | Format „Naslov · Apex Performance Shop” |
| `SeoService.set()` | stranice | `description`, `og:title`, `og:description`, `og:url`, canonical na `siteUrl + path`, JSON-LD |
| Strukturirani podaci | `ProductComponent` | `@graph` s `BreadcrumbList` (Shop → kategorija → proizvod) i `Product` (`Offer` u EUR, `InStock`/`OutOfStock`, slike, brend) |
| Stranice koje zovu `SeoService` | – | Početna, proizvod, prijava, moje narudžbe, favoriti, kontakt, pravne stranice. Ne zovu ga: narudžba, košarica, 404. |
| Sitemap | `GET /api/shop/sitemap.xml` | Početna, svi aktivni proizvodi s `lastmod`, tri pravne stranice; keš 1 h |
| Dijeljenje | `GET /api/shop/share/{slug}` | Statični HTML s OG oznakama za Instagram/WhatsApp/Facebook, `noindex`, preusmjerava na shop |
| `robots.txt` | `deploy/<env>/` | Produkcija dopušta sve i navodi sitemap; test sve zabranjuje |

Shop je čisti klijentski SPA (bez SSR-a ni prerenderiranja); `SeoService` računa na to da tražilice izvršavaju JavaScript.

### Pristupačnost

- `:focus-visible` stil u `styles.scss`; skriveni checkboxi filtara imaju vlastiti focus prikaz.
- `prefers-reduced-motion` poštuju splash, traka obavijesti i neke animacije.
- Pretraga je ARIA combobox (`role="combobox"`, `listbox`, `option`, `aria-activedescendant`, `aria-expanded`).
- Ladica košarice i tablica veličina su `role="dialog"` s `aria-modal` i `aria-labelledby`, zatvaraju se Escapeom; ladica je `visibility: hidden` kad je zatvorena.
- Gumbi za veličinu, boju, spol i favorit imaju `aria-pressed`; ikone su `aria-hidden`, ikonske poveznice imaju `aria-label`.
- Napredak do besplatne dostave je `role="progressbar"` s `aria-valuenow/min/max`.
- Glavna slika proizvoda i slike u košarici imaju `alt` s nazivom; ukrasne slike `alt=""`.
- Traka obavijesti ima `aria-live="off"` i `aria-hidden` na neaktivnim porukama.

---

## 9. Testovi

Testovi koriste **Karma + Jasmine** preko Angular buildera `@angular-devkit/build-angular:karma`
(`angular.json` → `test`): polyfills `zone.js` i `zone.js/testing`, `tsconfig.spec.json` (uključuje
`src/**/*.spec.ts`, tipovi `jasmine`), stil `src/styles.scss`, asseti iz `public/`. Nema vlastitog
`karma.conf.js`, koristi se zadana konfiguracija. Schematics u `angular.json` imaju `skipTests: true`, pa
`ng generate` ne stvara spec datoteke; dodaju se ručno.

| Naredba | Što radi |
|---|---|
| `npm test` (`ng test`) | Karma u watch načinu, otvara Chrome |
| `npm run test:ci` (`ng test --watch=false --browsers=ChromeHeadless`) | Jedno pokretanje u headless Chromeu, za CI i terminal |

Spec datoteke stoje uz datoteku koju testiraju, zajednički pomoćni kod je u `src/testing/products.ts`
(`product()` za testne proizvode, `clearShopStorage()` za ključeve `apex-shop-*`). Pokriveno (69 testova):
filtriranje kataloga, brojanje filtera, veličine, boje i preporuke (`catalog.ts`), cijene i popusti
(`models.ts`), košarica (`CartService`, `CartComponent`: cijene sa servera, dostava i besplatna dostava,
veći od promo koda i popusta za članove, poruke grešaka, plaćanje), favoriti (gosti i prijavljeni,
spajanje pri prijavi, vraćanje pri grešci), prijava i token (`AccountService`, `authInterceptor`),
API pozivi (`ShopApiService`), SEO (`SeoService`), zadnje gledani proizvodi i rute.
Pokretanje traži instaliran
Chrome ili Chromium (po potrebi varijabla `CHROME_BIN`). Pokrivenost: `ng test --code-coverage` (izlaz u `coverage/`, git-ignoriran).

---

## 10. Poznata ograničenja i nalazi

Ništa od ovoga nije ispravljeno; svaka stavka je prijedlog.

| # | Što | Gdje | Zašto je važno | Prijedlog |
|---|---|---|---|---|
| 1 | Javni odgovor narudžbe sadrži interna polja: `CustomerPhone`, `HasStockIssue`, `HasFraudWarning`, `DisputeStatus`, `DisputedAt`, `RefundedAmount`… | `ShopOrders.ToResponse` koriste i `GET /api/shop/orders/{id}` i `GET /api/shop/my-orders` (API) | Kupac (ili tko ima adresu povratka sa Stripea) vidi oznake prijevare i spora te interne podatke; shop ih ne koristi (`models.ts` → `Order` ih nema) | Uvesti zaseban, uži DTO za kupca; puni `ShopOrderResponse` ostaviti samo za `api/shop/admin/orders` |
| 2 | Stranice `/favoriti` i `/kontakt` se ne broje | `ShopVisitPaths.Pages` u `ShopVisits.cs` | Shop šalje posjete, API ih tiho odbacuje; statistika u administraciji je nepotpuna | Dodati `/favoriti` i `/kontakt` u `Pages` |
| 3 | „Javi mi kad stigne” dijeli rate limit s provjerom promo koda | `CreateShopStockAlertEndpoint` koristi `RateLimiting.ShopPromoCheck` | Isti brojač za dvije nepovezane radnje: nakon nekoliko provjera kodova prijava na obavijest vraća 429; shop tada pokazuje samo opću grešku (`ProductComponent.requestAlert` ne razlikuje 429) | Vlastita politika (npr. `shop-stock-alert`) i poruka za 429 u shopu |
| 4 | Stranica narudžbe, košarica i 404 ne zovu `SeoService` | `OrderComponent`, `CartComponent`, `NotFoundComponent` | Canonical, `og:url` i `description` ostaju od prethodne stranice (npr. canonical proizvoda na stranici narudžbe) | Zvati `seo.set(...)` u tim komponentama; za privatne stranice dodati `<meta name="robots" content="noindex">` |
| 5 | Privatne stranice nisu isključene iz indeksiranja u produkciji | `deploy/production/robots.txt` (`Allow: /`), nema `noindex` na `/narudzba`, `/moje-narudzbe`, `/prijava`, `/kosarica` | Tražilice mogu indeksirati prazne ili privatne stranice | `Disallow` za te putanje u `robots.txt` ili meta `noindex` preko `SeoService` |
| 6 | Testovi se ne pokreću u CI-ju | `deploy-test.yml`, `deploy-production.yml` | Spec datoteke koje se dodaju ne štite deploy | Dodati korak `npm run test:ci` prije builda (runner treba Chrome) |
| 8 | Nakon korekcije zalihe nestaje broj čekanja | `AdjustShopStockEndpoint` vraća `ShopStockRowResponse` bez `WaitingAlerts` (zadano 0); `ShopStockComponent` zamjenjuje redak odgovorom | Admin do osvježavanja ne vidi da kupci čekaju tu varijantu | Izračunati `WaitingAlerts` i u odgovoru `POST /stock/{variantId}` |
| 9 | Zaliha se ne rezervira između checkouta i plaćanja | `ShopCheckoutEndpoint` provjerava zalihu, `ShopOrderService.ConfirmAsync` je smanjuje | Dvije istovremene kupnje zadnjeg komada obje prolaze; druga dobiva `HasStockIssue` i ručno rješavanje | Prihvatljivo uz male količine; inače rezervacija pri checkoutu i oslobađanje pri isteku sesije |
| 10 | BoxNow karta bez provjere `partnerId` | `CartComponent.loadMap` (`Number(settings.boxNowPartnerId)`); u produkciji API vraća `null` dok `BoxNow:ApexPerformance:PartnerId` nije postavljen | Widget dobiva `0` i karta ne radi, a kupac ne može odabrati paketomat ni platiti, bez jasne poruke | Ako je `boxNowPartnerId` prazan, prikazati poruku „dostava trenutačno nije dostupna” (uz stavku 2 kontrolne liste) |
| 11 | Provjera promo koda ne filtrira obrisane varijante i neaktivne proizvode | `CheckShopPromoCodeEndpoint` (upit nad `ShopProductVariants` bez `IsDeleted`/`IsActive`) | Popust se može prikazati za proizvod koji se ne može kupiti; checkout ga ipak odbija (404) | Isti filter kao u checkoutu |
| 12 | Neusklađena validacija kontakt obrasca | Shop traži poruku od barem 5 znakova; `ShopContactValidator` samo `NotEmpty` | Izravni poziv API-ja prolazi s porukom od 1 znaka | Dodati `MinimumLength(5)` na API ili ukloniti pravilo u shopu |
| 13 | Tekst privatnosti ne navodi sve spremljene podatke | `legal.component.html` (odjeljak „Kolačići i podaci u pregledniku”) | Nisu spomenuti `apex-shop-filters-hidden` i `sessionStorage` ključ `apex-splash` | Dopuniti tekst (prije pravne provjere, stavka 3 liste) |
| 14 | Zastarjela napomena o plaćanju u `CLAUDE.md` | „Payments (once added): … Keys go into the GitHub Environment secrets” | Plaćanje već postoji, a Stripe ključevi su na API-ju (`Stripe:ApexPerformance:*`), ne u GitHub okruženju shopa; shop nema ključeve | Ažurirati odjeljak „Known gotchas” |
| 15 | Dupla logika spremanja liste u preglednik | `browser-list.ts` (`storedIds`) koristi samo `RecentlyViewedService`; `FavoritesService.storedFavorites` ponavlja isti obrazac | Dva mjesta za isto ponašanje (try/catch, `effect`) | Poopćiti `storedIds` na generički tip s funkcijom čitanja i koristiti ga u oba servisa |
| 16 | Nekorištena polja modela | `models.ts`: `PromoCheck.discountType`, `discountValue`; `Order.customerName`, `shippedAt` | Model obećava podatke koje nijedna stranica ne koristi | Ukloniti ili iskoristiti (npr. datum slanja u „Moje narudžbe”) |
| 17 | Nema najava za čitače ekrana | Poruke grešaka i uspjeha u `CartComponent`, `ContactComponent`, `ProductComponent`, `LoginComponent` nemaju `aria-live`/`role="status"` | Korisnik čitača ekrana ne čuje „Poruka je poslana” ili grešku promo koda | Omotati poruke u `role="status"` / `role="alert"` |
| 18 | `og:image` vodi na domenu aplikacije | `index.html` (`https://apex-performance.fit/assets/...`) | Shop ovisi o datoteci drugog sitea; i test shop pokazuje produkcijsku sliku | Staviti sliku u `public/` i koristiti apsolutnu adresu shopa |
| 19 | `/moje-narudzbe` štiti provjera u konstruktoru | `MyOrdersComponent` | Radi, ali nije konzistentno s Angular obrascem; istekli token otkriva se tek na 401 | Funkcijski `canActivate` guard koji koristi `AccountService.isLoggedIn` |
| 20 | Datum ažuriranja pravnih tekstova je zakucan | `LegalComponent.updated = '29. 10. 2026.'` | Lako se zaboravi promijeniti uz izmjenu teksta | Držati datum uz tekst po stranici ili ga ažurirati u istom commitu s tekstom |
