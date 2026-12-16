# Status projekta

> Ovu datoteku ažurira Claude Code na kraju svake sesije. Iz nje se puni dashboard svih projekata.

- **Projekt:** Apex Performance – Webshop (Angular)
- **Klijent:** Apex Performance (obrt)
- **Status:** U razvoju – trgovina radi samo na testu, production još pokazuje stranicu „uskoro”
- **Verzija:** test je 32 commita ispred productiona; production ima samo stranicu „uskoro”, ovaj STATUS.md i kontrolnu listu u CLAUDE.md
- **Zadnje ažurirano:** 2026-12-16

## Zadnje isporučeno
- 2026-12-16 (test, production) STATUS.md je i na `production` grani, isti kao na `test`
- 2026-12-15 (test) CLAUDE.md: pravilo za brisanje merganih i nepotrebnih brancheva (`production` i `test` se nikad ne brišu)
- 2026-12-13 (test) CLAUDE.md: prije svakog rada povući zadnje promjene s `production` (bez da korisnik traži)
- 2026-12-11 (test) Ispravci iz pregleda koda, niži prioritet: promo kod, povratak sa Stripea, zaokruživanje popusta za članove, filtar cijene, oznaka „Rasprodano”, favoriti, vodič za veličine, pristupačnost
- 2026-12-11 (test) Ispravci iz pregleda koda: katalog prati adresu, poveznica na obrazac za povrat, košarica, narudžba i prijava
- 2026-12-11 (test) Deploy: 404 za nepostojeće datoteke, HTML bez cachea, deploy samo sa svog brancha, provjera deployane verzije
- 2026-12-10 (test) Košarica: povratak sa Stripea bez plaćanja vraća rezervirane komade na zalihu

## Čeka
- Prvi izlazak na production: vlasnik treba potvrditi kontrolnu listu iz `CLAUDE.md` (Stripe i BoxNow za obrt na production API-ju, pravnik za pravne stranice, računovođa za trgovinu putem interneta, proizvodi i postavke u production administraciji, odobrenje na `production` GitHub Environmentu).

## Klijent
- Webshop još nije otvoren kupcima: shop.apex-performance.fit pokazuje stranicu „uskoro”.
