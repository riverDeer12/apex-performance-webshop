# Status projekta

> Ovu datoteku ažurira Claude Code na kraju svake sesije. Iz nje se puni dashboard svih projekata.

- **Projekt:** Apex Performance – Webshop (Angular)
- **Klijent:** Apex Performance (obrt)
- **Status:** U razvoju – trgovina radi samo na testu, production još pokazuje stranicu „uskoro”
- **Verzija:** test (bcb7c99) je 28 commitova ispred productiona (308564a)
- **Zadnje ažurirano:** 2026-12-13

## Zadnje isporučeno
- 2026-12-11 (test) Ispravci iz pregleda koda, niži prioritet: promo kod, povratak sa Stripea, zaokruživanje popusta za članove, filtar cijene, oznaka „Rasprodano”, favoriti, vodič za veličine, pristupačnost
- 2026-12-11 (test) Ispravci iz pregleda koda: katalog prati adresu, poveznica na obrazac za povrat, košarica, narudžba i prijava
- 2026-12-11 (test) Deploy: 404 za nepostojeće datoteke, HTML bez cachea, deploy samo sa svog brancha, provjera deployane verzije
- 2026-12-10 (test) Košarica: povratak sa Stripea bez plaćanja vraća rezervirane komade na zalihu
- 2026-12-10 (test) Noindex i robots za privatne stranice, SEO na košarici, narudžbi i 404, poruke za BoxNow, besplatnu dostavu i obavijesti o zalihi, čitači ekrana, tekst privatnosti
- 2026-12-09 (test) Stranica narudžbe: plaćena narudžba koju je trgovina otkazala ne prikazuje se kao istekla uplata; stvarni format broja narudžbe u kontakt obrascu

## Čeka
- Prvi izlazak na production: vlasnik treba potvrditi kontrolnu listu iz `CLAUDE.md` (Stripe i BoxNow za obrt na production API-ju, pravnik za pravne stranice, računovođa za trgovinu putem interneta, proizvodi i postavke u production administraciji, odobrenje na `production` GitHub Environmentu).

## Klijent
- Webshop još nije otvoren kupcima: shop.apex-performance.fit pokazuje stranicu „uskoro”.
