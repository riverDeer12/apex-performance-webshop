# Status projekta

> Ovu datoteku ažurira Claude Code na kraju svake sesije. Iz nje se puni dashboard svih projekata.

- **Projekt:** Apex Performance – Webshop (Angular)
- **Klijent:** Apex Performance (obrt)
- **Status:** U razvoju – trgovina radi samo na testu, production još pokazuje stranicu „uskoro”
- **Verzija:** test je 33 commita ispred productiona; production ima samo stranicu „uskoro”, ovaj STATUS.md i kontrolnu listu u CLAUDE.md
- **Zadnje ažurirano:** 2026-12-26

## Zadnje isporučeno
- 2026-12-26 (test) Košarica na mobitelu: ukupno iznad karte, nakon odabira paketomata skok na plaćanje; uz gumb za kupnju dostava i povrat u 14 dana; fokus u ploči košarice; Pokušaj ponovno kad se proizvodi ne učitaju
- 2026-12-18 (test) Bazna cijena i stranica Cjenici dodane pa uklonjene isti dan: cjenik vrijedi samo za pakete treninga (apex-performance.fit), ne za shop
- 2026-12-18 (test) Dodan dizajnerski skill Impeccable (.claude/skills/impeccable) za pregled i doradu sučelja
- 2026-12-16 (test, production) STATUS.md je i na `production` grani, isti kao na `test`
- 2026-12-15 (test) CLAUDE.md: pravilo za brisanje merganih i nepotrebnih brancheva (`production` i `test` se nikad ne brišu)
- 2026-12-13 (test) CLAUDE.md: prije svakog rada povući zadnje promjene s `production` (bez da korisnik traži)

## Čeka
- Prvi izlazak na production: vlasnik treba potvrditi kontrolnu listu iz `CLAUDE.md` (Stripe i BoxNow za obrt na production API-ju, pravnik za pravne stranice, računovođa za trgovinu putem interneta, proizvodi i postavke u production administraciji, odobrenje na `production` GitHub Environmentu).

## Klijent
- Webshop još nije otvoren kupcima: shop.apex-performance.fit pokazuje stranicu „uskoro”.
