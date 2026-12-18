# Apex Performance Shop – korisnički priručnik

Priručnik za kupce webshopa Apex Performance i za djelatnike studija koji shop vode iz administracije.

## Sadržaj

1. [Uvod](#1-uvod)
2. [Za kupce](#2-za-kupce)
   - 2.1 [Izgled shopa i glavni izbornik](#21-izgled-shopa-i-glavni-izbornik)
   - 2.2 [Pregled i pretraživanje proizvoda](#22-pregled-i-pretraživanje-proizvoda)
   - 2.3 [Stranica proizvoda](#23-stranica-proizvoda)
   - 2.4 [Favoriti i nedavno pregledano](#24-favoriti-i-nedavno-pregledano)
   - 2.5 [Košarica](#25-košarica)
   - 2.6 [Promo kodovi](#26-promo-kodovi)
   - 2.7 [Popust za članove studija](#27-popust-za-članove-studija)
   - 2.8 [Dostava i troškovi dostave](#28-dostava-i-troškovi-dostave)
   - 2.9 [Narudžba i plaćanje (Stripe)](#29-narudžba-i-plaćanje-stripe)
   - 2.10 [Stranica narudžbe nakon plaćanja](#210-stranica-narudžbe-nakon-plaćanja)
   - 2.11 [Prijava i Moje narudžbe](#211-prijava-i-moje-narudžbe)
   - 2.12 [Kontakt](#212-kontakt)
   - 2.13 [Pravne stranice](#213-pravne-stranice)
   - 2.14 [Cjenici i bazna cijena](#214-cjenici-i-bazna-cijena)
3. [Za administratore trgovine](#3-za-administratore-trgovine)
   - 3.1 [Pristup i izbornik Webshop](#31-pristup-i-izbornik-webshop)
   - 3.2 [Narudžbe i statusi](#32-narudžbe-i-statusi)
   - 3.3 [Slanje paketa i BoxNow naljepnice](#33-slanje-paketa-i-boxnow-naljepnice)
   - 3.4 [Proizvodi](#34-proizvodi)
   - 3.5 [Skladište (zaliha)](#35-skladište-zaliha)
   - 3.6 [Promo kodovi](#36-promo-kodovi)
   - 3.7 [Statistika](#37-statistika)
   - 3.8 [Postavke shopa](#38-postavke-shopa)
4. [Česta pitanja i rješavanje problema](#4-česta-pitanja-i-rješavanje-problema)

---

## 1. Uvod

**Apex Performance Shop** je internetska trgovina studija Apex Performance: odjeća i oprema za trening koju
nosi i ekipa studija. Kupac odabire proizvode, BoxNow paketomat za dostavu i plaća karticom na sigurnoj
stranici Stripea. Fiskalizirani račun stiže e-mailom.

**Adresa shopa**

| Okruženje | Adresa | Napomena |
|---|---|---|
| Produkcija | https://shop.apex-performance.fit | Trenutno prikazuje stranicu „uskoro“; shop tamo još nije otvoren. |
| Test | https://test.shop.apex-performance.fit | Ovdje shop trenutno radi. |

Testni shop na vrhu svake stranice ima traku **TEST · plaćanje testnim karticama, npr. 4242 4242 4242 4242**.
Na testu se ne naplaćuje ništa stvarno, a pravne stranice imaju napomenu da je tekst nacrt koji još treba
provjeriti odvjetnik.

**Kome je shop namijenjen**

- **Kupcima** – svatko može kupovati, prijava nije potrebna.
- **Članovima (klijentima) studija** – mogu se prijaviti računom iz aplikacije Apex Performance i, ako je
  popust uključen, dobivaju popust za članove na sve proizvode.
- **Administratorima studija** – shop (proizvode, zalihu, narudžbe, promo kodove, postavke) vode u
  administraciji Apex Performance (https://apex-performance.fit), u izborniku **Webshop**.

> Slika: naslovna stranica shopa s bannerom, trakom s obavijestima i popisom proizvoda.

---

## 2. Za kupce

### 2.1 Izgled shopa i glavni izbornik

Na vrhu stranice je traka s obavijestima koja se izmjenjuje svakih nekoliko sekundi (zaustavi se kad
mišem prijeđete preko nje), npr.:

- **Besplatna dostava za narudžbe od …** (iznos iz postavki shopa),
- **Članovi Apex Performance-a imaju … % popusta** (vodi na prijavu) ili, nakon prijave,
  **Vaš popust za članove: … % na sve proizvode**,
- **Dostava u BoxNow paketomat diljem Hrvatske**,
- **Povrat u 14 dana** (vodi na stranicu Povrat i reklamacije).

U zaglavlju se nalaze:

| Element | Čemu služi |
|---|---|
| Logo **APEX PERFORMANCE SHOP** | Povratak na naslovnu stranicu (popis proizvoda). |
| Ikona povećala (**Pretraži**) | Brza pretraga s prijedlozima, polje **Što tražite?**. |
| Ikona srca (**Favoriti**) | Popis favorita; broj na ikoni je broj spremljenih proizvoda. |
| **Prijava** / vaše ime | Prijava; kad ste prijavljeni, prikazuje se vaše ime i vodi na **Moje narudžbe**. |
| **Košarica** | Košarica; broj na ikoni je ukupni broj komada. |

U podnožju su odjeljci **Dostava** i **Kontakt** (gumb **Pošalji poruku →**), poveznice
**Opći uvjeti kupnje**, **Povrat i reklamacije**, **Privatnost i kolačići**, **Cjenici** te podaci o prodavatelju.
Iznad podnožja je traka s tri informacije: **Dostava u BoxNow paketomat** (cijena dostave i iznos od kojeg je
besplatna), **Povrat u 14 dana** i **Plaćanje karticom**.

> Slika: zaglavlje shopa s ikonama pretrage, favorita, prijave i košarice.

### 2.2 Pregled i pretraživanje proizvoda

**Gdje:** naslovna stranica (`/`), naslov **Shop**.

Proizvodi se prikazuju u mreži po 24. Ispod popisa piše **Prikazano X od Y** i gumb **Prikaži još …** koji
dodaje sljedećih 24. Svaka kartica proizvoda prikazuje sliku, kategoriju, naziv i cijenu, a po potrebi i oznaku:

- **Rasprodano** – nijedna veličina/boja nije na zalihi (ispod je poveznica **Javi mi kad stigne →**),
- **Novo** – proizvod dodan u posljednjih 30 dana,
- **Cijena za članove** – prijavljeni član vidi sniženu cijenu (stara cijena je precrtana).

Ako proizvod ima više boja, ispod slike su kružići boja (najviše pet, ostale kao „+2“ i sl.).

**Pretraga**

1. Upišite pojam u polje **Pretraži proizvode** iznad popisa – popis se filtrira dok tipkate.
2. Ili kliknite povećalo u zaglavlju i upišite pojam u **Što tražite?**. Nakon dva znaka pojavljuje se do
   šest prijedloga; klik na prijedlog otvara proizvod.
3. Za sve rezultate kliknite **Svi rezultati (N) →** ili pritisnite Enter.

Pretraga traži u nazivu, kategoriji, opisu i ključnim riječima, ne razlikuje velika i mala slova ni
dijakritičke znakove („carape“ pronalazi „Čarape“). Ako upišete više riječi, proizvod mora sadržavati sve.
Ako nema rezultata, prikazuje se **Nema proizvoda za „…“** odnosno **Nema takvih proizvoda** s gumbom
**Prikaži sve proizvode**.

**Za koga i kategorije**

- Gumbi **Sve**, **Žene**, **Muškarci** iznad popisa (prikazuju se samo ako proizvodi imaju to označeno).
  Unisex proizvodi i oprema prikazuju se i pod **Žene** i pod **Muškarci**.
- Gumbi kategorija (**Sve** pa nazivi kategorija) – prikazuje se jedna kategorija.

**Filtri**

Na računalu su filtri u stupcu lijevo (gumb **Sakrij filtre** / **Prikaži filtre**; shop pamti vaš izbor).
Na mobitelu gumb **Filtri** otvara ploču preko stranice. Dostupni filtri (prikazuju se samo oni koji imaju smisla
za trenutnu ponudu):

| Filtar | Opis |
|---|---|
| **Kategorija** | Jedna ili više kategorija. |
| **Boja** | Kružići boja s nazivom. |
| **Veličina** | Grupirano na **Slovne**, **Brojevi** i **Ostale** kad ih ima više vrsta. |
| **Cijena (€)** | Polja **od** i **do**. |
| **Materijal**, **Kolekcija**, **Aktivnost**, **Sezona**, **Ključne riječi** | Oznake koje upisuje administrator; **Prikaži sve (+N)** pokazuje ostale. |
| **Dostupnost** | Prekidač **Samo na zalihi**. |

Broj uz svaku vrijednost pokazuje koliko bi proizvoda bilo prikazano. Vrijednosti iste skupine su
alternative (npr. Crna *ili* Bijela), a različiti filtri moraju vrijediti zajedno.

Odabrani filtri prikazuju se iznad proizvoda kao oznake s ✕ (klik uklanja filtar). **Očisti** briše filtre
iz ploče (pretraga i izbor Žene/Muškarci ostaju), **Očisti sve** briše sve oznake. Na mobitelu gumb
**Prikaži N** zatvara ploču.

**Poredak** (padajući izbornik): **Preporučeno** (redoslijed iz administracije), **Cijena: od najniže**,
**Cijena: od najviše**, **Najnovije**.

**Brzo dodavanje u košaricu:** na kartici proizvoda gumb **+** (**Brzo dodaj u košaricu**) otvara izbor
veličina; klik na veličinu odmah dodaje proizvod (u odabranoj boji kartice). Proizvod bez veličina dodaje se
gumbom **Dodaj u košaricu**.

> Napomena: odabrani filtri, pretraga i poredak upisuju se u adresu stranice, pa se nakon povratka s
> proizvoda vraćate na isti popis, a poveznicu s filtrima možete i poslati nekome.

> Slika: ploča s filtrima i odabrani filtri kao oznake iznad proizvoda.

### 2.3 Stranica proizvoda

**Gdje:** klik na proizvod; adresa `/proizvod/<naziv-proizvoda>`.

Na stranici su putanja (**Shop** › kategorija › proizvod), slike, kategorija, naziv, cijena, izbor veličine i
boje, stanje zalihe, gumb za košaricu, **Opis**, ključne riječi (klik filtrira shop po njoj) i gumb **Podijeli**.

**Slike:** prva slika je glavna; ispod su sličice (**Slika 1**, **Slika 2** …) – klik prikazuje tu sliku.

**Veličina i boja**

1. Kliknite veličinu pod **Veličina** i boju pod **Boja**. Odabrano se prikazuje uz naslov (npr. „Veličina · M“).
2. Prekriženi/izblijeđeni izbori su rasprodani (savjet pri prelasku mišem: **Rasprodano: odaberite i javit ćemo vam**).
3. Ako proizvod ima samo jednu veličinu ili boju, shop je odabire sam.

**Stanje zalihe** (ispod izbora):

| Prikaz | Značenje |
|---|---|
| **Na zalihi** | Dostupno. |
| **Još samo N kom.** | Na zalihi su 3 ili manje komada. |
| **Rasprodano** | Odabrane veličine/boje trenutno nema. |
| **Odaberite veličinu.** / **Odaberite boju.** | Još niste odabrali sve. |

**Vodič za veličine**

1. Kliknite **Vodič za veličine** pokraj naslova **Veličina**.
2. Otvara se tablica tjelesnih mjera za vrstu proizvoda (gornji dijelovi, donji dijelovi, obuća ili čarape);
   veličine koje ovaj proizvod ima su istaknute. Za proizvode s brojčanim veličinama dodan je stupac sa slovnom
   veličinom (ženske ili muške brojke).
3. Pod **Kako izmjeriti** su upute. Zatvorite s ✕ ili tipkom Esc.

> Napomena: tablica prikazuje **tjelesne mjere**, ne mjere odjeće. Mjere su okvirne; ako ste između dvije
> veličine, vodič savjetuje veću (za tijesniji kroj manju).

**Dodavanje u košaricu**

1. Odaberite veličinu i boju.
2. Količinu promijenite gumbima **−** i **+** (najviše 20 komada iste veličine/boje).
3. Kliknite **Dodaj u košaricu →**.
4. S desne strane otvara se ploča **Dodano u košaricu** s ukupnim iznosom i porukom koliko još nedostaje do
   besplatne dostave. Odaberite **Pogledaj košaricu →** ili **Nastavi kupnju**.

Kad se pomaknete ispod gumba za kupnju, na dnu ekrana pojavljuje se traka s nazivom, cijenom i gumbom
**Dodaj** (odnosno **Odaberi** ako još niste odabrali veličinu/boju).

**Javi mi kad bude dostupno**

Za rasprodanu veličinu ili boju možete zatražiti obavijest e-mailom:

1. Odaberite rasprodanu veličinu i boju.
2. U okviru **Javi mi kad bude dostupno** upišite e-mail (ako ste prijavljeni, koristi se e-mail s računa;
   **Drugi e-mail** omogućuje upis druge adrese).
3. Kliknite **Javi mi**. Potvrda: **Javit ćemo vam!**
4. Kad se zaliha te veličine/boje ponovno popuni, stiže **jedan** e-mail s poveznicom na proizvod.

> Napomena: adresa se koristi samo za tu jednu poruku i briše se najkasnije nakon 6 mjeseci. Ako je proizvod
> u međuvremenu skriven ili je zaliha ponovno nula, e-mail se ne šalje.

**Podijeli:** na mobitelu otvara izbornik za dijeljenje; na računalu kopira poveznicu (**Poveznica je kopirana.**).
Poveznica prikazuje sliku i naziv proizvoda u pregledu (WhatsApp, Instagram i sl.) i vodi na proizvod u shopu.

**Uklapa se uz ovo:** ispod proizvoda su prijedlozi za cijeli komplet – najprije proizvodi koje je odabrao
administrator, zatim proizvodi iz drugih kategorija sličnih boja ili oznaka (samo oni na zalihi).

> Slika: stranica proizvoda s odabranom veličinom, stanjem zalihe i gumbom Dodaj u košaricu.
> Slika: prozor Vodič za veličine.

### 2.4 Favoriti i nedavno pregledano

**Favoriti** služe za spremanje proizvoda za kasnije.

1. Kliknite srce na kartici proizvoda (**Dodaj u favorite**) ili na stranici proizvoda pokraj gumba za
   košaricu (**Spremi u favorite s odabranom veličinom i bojom**).
2. Ponovni klik uklanja proizvod (**Ukloni iz favorita**).
3. Popis otvorite ikonom srca u zaglavlju (stranica **Favoriti**). Kartice prikazuju i spremljeni izbor,
   npr. **Spremljeno: M / Crna**.

Napomene:

- Favorit pamti veličinu i boju koje su bile odabrane; ako ih na stranici proizvoda promijenite dok je
  proizvod u favoritima, spremi se novi izbor.
- **Bez prijave** favoriti se čuvaju samo u tom pregledniku (najviše 100).
- **Prijavljenim članovima** favoriti se spremaju uz račun i isti su na svim uređajima. Pri prijavi se
  favoriti iz preglednika prebacuju na račun; nakon odjave popis u pregledniku je prazan.
- Proizvodi koji više nisu u ponudi ne prikazuju se.

**Nedavno pregledano:** na naslovnoj stranici i ispod proizvoda prikazuje se do 8 proizvoda koje ste
nedavno otvorili. Popis se čuva samo u pregledniku.

> Slika: stranica Favoriti s oznakom „Spremljeno: …“ na kartici.

### 2.5 Košarica

**Gdje:** **Košarica** u zaglavlju; adresa `/kosarica`.

Košarica se čuva u pregledniku (ostaje i nakon zatvaranja stranice). Cijene i zaliha ponovno se provjeravaju
pri otvaranju košarice i pri plaćanju, pa vrijede uvijek trenutne cijene iz shopa.

**Promjena košarice**

1. Količinu mijenjajte gumbima **−** / **+** (najviše 20 po stavci). Smanjenje ispod 1 uklanja stavku.
2. Stavku uklonite gumbom **×**.
3. Ako neka stavka više nije dostupna, piše **Više nije dostupno – uklonite iz košarice**; dok je ne uklonite,
   plaćanje nije moguće.

**Pregled** (desno) prikazuje: **Proizvodi**, redak popusta (ako postoji), **Dostava** (iznos ili **Besplatno**),
traku napretka do besplatne dostave (**Još X do besplatne dostave.** / **Ostvarili ste besplatnu dostavu.**)
i **Ukupno**.

Ako je košarica prazna, piše **Košarica je prazna.** s gumbom **Pogledaj proizvode**.

> Slika: košarica s popisom proizvoda, kartom paketomata i pregledom iznosa.

### 2.6 Promo kodovi

1. U košarici, u polje **Promo kod**, upišite kod (velika i mala slova nisu bitna).
2. Kliknite **Primijeni**.
3. Ako je kod valjan, u pregledu se pojavljuje redak **Promo kod KOD** s iznosom popusta. Kod uklonite
   poveznicom **ukloni kod**.

Moguće poruke:

| Poruka | Značenje |
|---|---|
| **Kod … ne postoji ili više ne vrijedi.** | Kod je nepoznat, isključen, izvan razdoblja važenja ili iskorišten. |
| **Kod … ne vrijedi za proizvode u košarici.** | Kod vrijedi samo za druge proizvode. |
| **Previše pokušaja. Pokušajte ponovno za nekoliko minuta.** | Previše provjera u kratkom vremenu. |
| **Kod se trenutno ne može provjeriti. Pokušajte ponovno.** | Privremena greška. |

Napomene:

- Popust promo koda vrijedi **po komadu** (postotak ili iznos u eurima), za sve proizvode ili samo za
  proizvode koje je odredio administrator.
- Upisani kod shop pamti i ponovno ga provjerava kad promijenite sadržaj košarice te pri plaćanju. Ako u
  međuvremenu prestane vrijediti, uklanja se uz poruku **Promo kod više ne vrijedi i uklonjen je. Provjerite
  iznos i pokušajte ponovno.**
- Promo kod i popust za članove **ne zbrajaju se**: za svaki proizvod vrijedi veći od dva popusta.

### 2.7 Popust za članove studija

Klijenti studija Apex Performance mogu dobiti popust na sve proizvode ako je administrator u postavkama
uključio popust (postotak veći od 0).

1. Kliknite **Prijava** u zaglavlju (ili poveznicu **Član Apex Performance-a? Prijavite se za …** na naslovnoj
   stranici ili u košarici).
2. Prijavite se računom iz aplikacije Apex Performance (vidi 2.11).
3. Nakon prijave cijene na karticama i stranici proizvoda prikazuju se sniženo (**Cijena za članove**,
   **cijena za članove**), a na naslovnoj stranici piše **Vaš popust za članove: … %**.
4. U košarici se popust prikazuje kao **Popust za članove … %**.

> Napomena: popust dobivaju samo korisnici koji su klijenti studija. Prijava drugim računom (npr. trenera)
> je moguća, ali bez popusta. Ako uz popust za članove upišete i promo kod, za svaki proizvod vrijedi veći
> popust; redak popusta tada može glasiti npr. **Promo kod APEX10 + Popust za članove 10 %**.

### 2.8 Dostava i troškovi dostave

Dostava je isključivo u **BoxNow paketomat** na području Hrvatske.

**Odabir paketomata**

1. U košarici, u okviru **BoxNow paketomat**, prikazuje se karta (**Odaberite paketomat na karti. Kad paket
   stigne, BoxNow vam šalje kod za otvaranje.**).
2. Na karti pronađite i odaberite paketomat.
3. Odabrana adresa i poštanski broj prikazuju se u okviru; promjena gumbom **Promijeni**.

Shop pamti odabrani paketomat za iduću kupnju. Bez paketomata ispod pregleda piše **Za plaćanje odaberite
paketomat.**

**Troškovi dostave**

- Cijenu dostave i iznos od kojeg je dostava besplatna određuje administrator (prikazani su u traci na dnu
  stranice i u košarici; bez posebnih postavki to je 3,50 € i besplatno od 50,00 €).
- Za besplatnu dostavu računa se iznos proizvoda **nakon popusta**.
- Narudžba se u pravilu šalje u roku od 3 radna dana od plaćanja. Kad paket stigne u paketomat, BoxNow šalje
  poruku s kodom za otvaranje na telefon upisan pri plaćanju.

> Slika: BoxNow karta u košarici i odabrani paketomat s gumbom Promijeni.

### 2.9 Narudžba i plaćanje (Stripe)

Za kupnju **prijava nije potrebna**.

1. Provjerite proizvode i količine u košarici.
2. Odaberite BoxNow paketomat.
3. Po želji upišite promo kod.
4. Označite potvrdni okvir **Pročitao/la sam i prihvaćam Opće uvjete kupnje i upoznat/a sam s pravom na
   jednostrani raskid.** (poveznice otvaraju uvjete u novoj kartici).
5. Kliknite **Naruči i plati karticom** (tijekom otvaranja piše **Otvaram plaćanje…**).
6. Otvara se Stripeova stranica za plaćanje na hrvatskom. Upišite e-mail, ime, adresu za račun, telefon i
   podatke kartice te potvrdite plaćanje.
7. Nakon plaćanja Stripe vas vraća na stranicu narudžbe u shopu (vidi 2.10).

Napomene:

- Gumb za plaćanje aktivan je tek kad je košarica neprazna, paketomat odabran, sve stavke dostupne i uvjeti
  prihvaćeni.
- Prodavatelj ne vidi i ne sprema podatke o kartici. Telefon je potreban jer BoxNow na njega šalje kod.
- Stranica za plaćanje vrijedi otprilike sat vremena; neplaćena narudžba nakon toga se otkazuje.
- Dok plaćate, komadi iz vaše košarice su **rezervirani za vas**: drugi kupci ih tada vide kao rasprodane i
  ne mogu ih kupiti. Rezervacija prestaje kad platite, odustanete ili stranica za plaćanje istekne.
- Ako na Stripeovoj stranici odustanete, vraćate se u košaricu, proizvodi su i dalje u njoj, a rezervacija
  se odmah poništava (možete ponovno pokrenuti plaćanje).
- Potvrda narudžbe („Narudžba … je zaprimljena“) i fiskalizirani račun stižu na e-mail upisan pri plaćanju.
- Cijene su konačne; prodavatelj nije u sustavu PDV-a.

Moguće poruke pri pokretanju plaćanja:

| Poruka | Što učiniti |
|---|---|
| **Nekih proizvoda više nema dovoljno na zalihi. Smanjite količinu ili ih uklonite iz košarice.** | Smanjite količinu ili uklonite označenu stavku. |
| **Neki proizvod iz košarice više nije u ponudi. Uklonite ga pa pokušajte ponovno.** | Uklonite stavku označenu kao nedostupnu. |
| **Previše pokušaja. Pričekajte nekoliko minuta pa pokušajte ponovno.** | Pričekajte. |
| **Plaćanje trenutno nije dostupno. Pokušajte ponovno kasnije.** | Pokušajte kasnije ili se javite putem kontakta. |
| **Plaćanje se nije moglo pokrenuti. Provjerite internetsku vezu i pokušajte ponovno.** | Provjerite vezu. |

> Slika: dno pregleda košarice s potvrdnim okvirom uvjeta i gumbom Naruči i plati karticom.

### 2.10 Stranica narudžbe nakon plaćanja

**Gdje:** na nju vas automatski vraća Stripe (adresa `/narudzba/...`). Stranica radi samo s poveznicom iz
Stripea; potvrda narudžbe stiže i e-mailom.

| Prikaz | Značenje |
|---|---|
| **Potvrđujemo plaćanje…** | Shop provjerava plaćanje sa Stripeom (do 20-ak sekundi). |
| **Plaćanje još nije potvrđeno** | Potvrda nije stigla na vrijeme. Ako ste platili, potvrda stiže e-mailom za nekoliko minuta; gumb **Natrag u košaricu**. |
| **Hvala na narudžbi!** | Narudžba je plaćena. Prikazani su broj narudžbe, e-mail za račun, odabrani paketomat, proizvodi, popust, dostava i **Ukupno**. Košarica se prazni. |
| **Narudžba nije plaćena** | Plaćanje je isteklo ili je otkazano; proizvodi su i dalje u košarici. |
| **Narudžba … je otkazana** (nakon plaćanja) | Trgovina je otkazala plaćenu narudžbu; novac se vraća na karticu. Gumb **Kontakt** otvara obrazac s upisanim brojem narudžbe. |
| **Narudžba … je otkazana** | Novac je vraćen na karticu (banci obično treba 5–10 dana). |
| **Narudžba nije pronađena** | Poveznica nije ispravna; potvrda je, ako ste platili, stigla e-mailom. |

Broj narudžbe ima oblik **AP-GGMMDD-NNNN** (npr. AP-261027-4821). Navedite ga kad nam se javljate.

> Slika: stranica „Hvala na narudžbi!“.

### 2.11 Prijava i Moje narudžbe

**Prijava** nije potrebna za kupnju; služi članovima studija za popust, favorite na računu i pregled narudžbi.

1. Kliknite **Prijava** u zaglavlju.
2. Upišite **Korisničko ime ili e-mail** i **Lozinka** – iste kao u aplikaciji Apex Performance.
3. Kliknite **Prijavi se**.
4. Nakon prijave u zaglavlju se umjesto **Prijava** prikazuje vaše ime.

Napomene:

- Račun se dobiva kao član Apex Performance-a; u shopu se ne može napraviti novi račun.
- Zaboravljenu lozinku promijenite na https://apex-performance.fit (u shopu to nije moguće).
- Prijava u shop ne odjavljuje vas iz aplikacije i obrnuto.
- Poruke: **Korisničko ime ili lozinka nisu točni.**, **Previše pokušaja. Pokušajte ponovno za nekoliko minuta.**,
  **Prijava trenutno ne radi. Pokušajte ponovno.**

**Moje narudžbe**

1. Kad ste prijavljeni, kliknite svoje ime u zaglavlju.
2. Stranica **Moje narudžbe** prikazuje vaše ime, e-mail i, za članove, iznos popusta.
3. Za svaku narudžbu vidite broj, datum, status, proizvode, BoxNow paketomat, broj pošiljke (kad postoji),
   popust i ukupni iznos.
4. Gumb **Odjava** odjavljuje vas iz shopa.

Statusi u **Moje narudžbe**:

| Status | Značenje |
|---|---|
| **Plaćeno, pripremamo** | Plaćeno, paket se priprema. |
| **Poslano** | Paket je predan BoxNowu (dobili ste e-mail „Narudžba … je poslana“). |
| **Otkazano** | Narudžba je otkazana. |
| **Novac vraćen** | Iznos je u cijelosti vraćen na karticu. |

> Napomena: ovdje se prikazuju samo narudžbe napravljene **dok ste bili prijavljeni**. Narudžba bez prijave
> ne pojavljuje se ni ako kasnije upotrijebite isti e-mail. Neplaćeni pokušaji se ne prikazuju.

> Slika: stranica Moje narudžbe s jednom narudžbom.

### 2.12 Kontakt

**Gdje:** **Pošalji poruku →** u podnožju; adresa `/kontakt`.

1. Upišite **Ime i prezime** i **E-mail** (prijavljenim korisnicima su već upisani).
2. Ako se pitanje odnosi na narudžbu, upišite **Broj narudžbe**.
3. Upišite **Poruka** (najmanje 5 znakova).
4. Kliknite **Pošalji poruku**. Potvrda: **Poruka je poslana** – odgovor stiže na vaš e-mail, obično unutar
   jednog radnog dana.

Poruke o greškama: **Poruka nije poslana. Provjerite podatke i pokušajte ponovno.** i **Poslano je previše
poruka. Pokušajte ponovno za sat vremena.**

### 2.13 Pravne stranice

Poveznice su u podnožju svake stranice:

| Stranica | Adresa | Sadržaj |
|---|---|---|
| **Opći uvjeti kupnje** | `/uvjeti-kupnje` | Prodavatelj, cijene, sklapanje ugovora, plaćanje, dostava, prigovori. |
| **Povrat i reklamacije** | `/povrat-i-reklamacije` | Pravo na jednostrani raskid u 14 dana, povrat novca, reklamacije, obrazac. |
| **Privatnost i kolačići** | `/privatnost` | Koji se podaci obrađuju, kome se prosljeđuju, prava kupca, podaci u pregledniku. |

**Povrat proizvoda (jednostrani raskid)**

1. U roku od 14 dana od preuzimanja pošaljite izjavu o raskidu e-mailom ili poštom (adrese su na stranici
   **Povrat i reklamacije**).
2. Možete upotrijebiti obrazac na dnu stranice; gumb **Ispiši obrazac** ga ispisuje (obrazac nije obvezan).
3. Proizvod vratite u roku od 14 dana od slanja izjave, neoštećen i s etiketama. Izravne troškove povrata
   snosi kupac.
4. Novac se vraća na karticu kojom je plaćeno, najkasnije 14 dana od primitka izjave.

**Reklamacije** se prijavljuju e-mailom uz broj narudžbe i fotografiju nedostatka; odgovor stiže u roku od 15 dana.

> Napomena: shop ne koristi kolačiće za praćenje. U pregledniku čuva samo košaricu, paketomat, promo kod,
> prijavu, favorite i nedavno pregledane proizvode. Posjete se broje samo po stranici i danu.

---

### 2.14 Cjenici i bazna cijena

**Gdje:** **Cjenici** u podnožju; adresa `/cjenici`.

Ispod cijene proizvoda (na kartici i na stranici proizvoda) piše **Bazna cijena (datum): iznos** kad je
proizvod ima. Stranica **Cjenici** prikazuje cjenike zadnjih 30 dana, najnoviji (oznaka **Važeći**) prvi, s
vremenom i razlogom objave (**Dnevna objava**, **Promjena cijene** ili **Ručna objava**). **Preuzmi CSV ↓**
preuzima cjenik (otvara se u Excelu): naziv, šifra, marka, količina, maloprodajna cijena, najniža cijena u
zadnjih 30 dana, bazna cijena, barkod i kategorija. Cjenik se objavljuje svaki dan do 8:00 i pri svakoj
promjeni cijene; bazne cijene i šifre upisuju se u web aplikaciji (**Webshop → Proizvodi**, odjeljak **Cjenik**).

## 3. Za administratore trgovine

### 3.1 Pristup i izbornik Webshop

Shop se vodi u administraciji Apex Performance (https://apex-performance.fit), u izborniku **Webshop**.
Izbornik vide samo korisnici s ulogom administratora (Administrator ili SuperAdmin).

| Stavka izbornika | Čemu služi |
|---|---|
| **Narudžbe** | Pregled narudžbi, označavanje poslanih, otkazivanje. |
| **Proizvodi** | Dodavanje i uređivanje proizvoda, veličina, boja, slika. |
| **Skladište** | Zaliha po veličini/boji, primke, otpisi, korekcije, povijest. |
| **Promo kodovi** | Kodovi za popust. |
| **Statistika** | Pregledi, narudžbe, promet, lista čekanja. |
| **Postavke shopa** | Dostava, popust za klijente, e-mail za narudžbe. |

> Napomena: produkcijski i testni shop imaju **odvojene baze**. Proizvodi, zaliha i postavke uneseni u
> testnu administraciju ne pojavljuju se u produkcijskom shopu i obrnuto.

> Slika: izbornik Webshop u administraciji.

### 3.2 Narudžbe i statusi

**Gdje:** **Webshop → Narudžbe**.

Tablica prikazuje **Broj**, **Datum**, **Kupac** (ime i e-mail), **Komada**, **Ukupno**, **Status** i gumb
**Poslano** za plaćene narudžbe. Najnovije su na vrhu. Gumb **Osvježi** (ikona strelica) ponovno učitava popis.
Neplaćeni pokušaji su skriveni; prikazuje ih potvrdni okvir **Prikaži neplaćene**.

**Statusi u administraciji**

| Status | Značenje | Kako nastaje |
|---|---|---|
| **Nije plaćeno** | Kupac je otvorio plaćanje, ali ga nije dovršio. | Automatski; nakon isteka (oko 1 h) prelazi u Otkazano. |
| **Za slanje** | Plaćeno, treba poslati. | Automatski nakon potvrde plaćanja u Stripeu. |
| **Poslano** | Paket je predan BoxNowu. | Administrator klikne **Poslano**. |
| **Otkazano** | Otkazano. | Automatski za istekla plaćanja ili ručno (**Otkaži narudžbu**). |
| **Vraćen novac** | Iznos je u cijelosti vraćen u Stripeu. | Automatski kad Stripe javi puni povrat. |

**Ikone uz broj narudžbe**

- Narančasti trokut – **Zaliha je bila manja od naručenog, provjeri prije slanja.** (i e-mail o narudžbi
  ima u naslovu „PROVJERI ZALIHU“).
- Crveni štit – **Upozorenje na prijevaru**: banka javlja da je plaćanje vjerojatno prijevara.
- Zastavica – **Spor**: kupac je osporio plaćanje kod banke.

**Pregled detalja narudžbe**

1. Kliknite redak narudžbe.
2. U prozoru **Narudžba AP-…** vidite status, upozorenja, kupca (ime, e-mail, telefon), **BoxNow paketomat**
   (adresa, poštanski broj, ID) i **Pošiljka** (BoxNow broj), datume (**Kreirano**, **Plaćeno**, **Poslano**),
   stavke s popustima, **Proizvodi**, popust (promo kod i/ili **Popust za klijente**), **Dostava (BoxNow)** i
   **Ukupno**. Ako je u Stripeu vraćen novac, prikazuje se **Vraćeno u Stripeu: …**.

**Označavanje narudžbe poslanom**

1. Zapakirajte narudžbu i zalijepite BoxNow naljepnicu (vidi 3.3).
2. Predajte paket BoxNowu.
3. U **Narudžbe** kliknite **Poslano** u retku ili u detaljima narudžbe.
4. Status postaje **Poslano**, a kupac dobiva jedan e-mail „Narudžba … je poslana“.

Ako ste pogriješili, u detaljima kliknite **Još nije poslano** – narudžba se vraća u **Za slanje**.

> Napomena: gumb **Poslano** je onemogućen dok narudžba ima upozorenje na prijevaru ili otvoren spor.
> Kod upozorenja na prijevaru narudžbu nemojte slati, nego vratite novac u Stripeu. Kod spora dokaze predajte
> u Stripeu (Payments → Disputes) prije roka.

**Otkazivanje narudžbe**

1. Otvorite detalje plaćene ili poslane narudžbe.
2. Kliknite **Otkaži narudžbu** i potvrdite s **Da**.
3. Status postaje **Otkazano**. Kod narudžbe sa statusom **Za slanje** komadi se vraćaju na zalihu (u
   Skladištu kao „Povrat“). Kod **poslane** narudžbe ne vraćaju se (paket je otišao) – potvrda to i
   napiše; komade koje kupac vrati upišite u zalihu ručno.
4. **Novac vratite kupcu ručno u Stripeu** – otkazivanje u administraciji ne vraća novac.

**Povrat novca**

Povrat se radi isključivo u Stripe sučelju. Shop ga sam bilježi:

- **Puni povrat** narudžbe koja još nije poslana: status postaje **Vraćen novac**, komadi se vraćaju na zalihu.
- **Puni povrat** poslane narudžbe: status postaje **Vraćen novac**, ali komadi se **ne** vraćaju na zalihu
  automatski – kad roba stigne natrag, dodajte je u **Skladište** kao **Primka**.
- **Djelomični povrat**: status se ne mijenja, iznos se prikazuje u popisu (crveno, s minusom) i u detaljima.

O svakom povratu, sporu i upozorenju na prijevaru stiže e-mail na **E-mail za narudžbe**.

> Napomena: narudžbe sa statusom **Nije plaćeno**, **Otkazano** i **Vraćen novac** ne mogu se ručno mijenjati.

> Slika: prozor s detaljima narudžbe i gumbima Poslano i Otkaži narudžbu.

### 3.3 Slanje paketa i BoxNow naljepnice

Kad je narudžba plaćena, shop **automatski**:

1. smanjuje zalihu naručenih veličina/boja,
2. šalje kupcu e-mail „Narudžba … je zaprimljena“, a na **E-mail za narudžbe** e-mail „Nova narudžba …“,
3. stvara BoxNow pošiljku prema paketomatu koji je kupac odabrao,
4. šalje BoxNow naljepnicu (PDF u privitku) na **E-mail za narudžbe**, s naslovom „BoxNow naljepnica za
   narudžbu …“.

Broj pošiljke prikazuje se u detaljima narudžbe kao **Pošiljka**, a kupcu u **Moje narudžbe**.

**Slanje narudžbe – koraci**

1. Otvorite e-mail s naljepnicom i ispišite PDF.
2. U **Narudžbe** otvorite narudžbu i provjerite stavke te upozorenja (zaliha, prijevara, spor).
3. Zapakirajte proizvode i zalijepite naljepnicu.
4. Predajte paket BoxNowu.
5. Kliknite **Poslano**.

> Napomena: u administraciji nema gumba za ispis ili ponovno stvaranje naljepnice. Ako BoxNow privremeno ne
> radi, shop pošiljku pokušava stvoriti ponovno (nekoliko puta). Ako pošiljka postoji, a naljepnica nije
> stigla e-mailom, može se ispisati u BoxNow partnerskom portalu.

### 3.4 Proizvodi

**Gdje:** **Webshop → Proizvodi**.

Tablica prikazuje sliku, **Ime**, **Kategorija**, **Cijena**, **Zaliha** (ukupno i po veličini/boji; nula je
crvena), **U shopu** (**Prikazan** / **Skriven**) i gumbe za uređivanje i brisanje. Polje **Pretraži proizvode**
traži po nazivu i kategoriji.

**Dodavanje novog proizvoda**

1. Kliknite **Novi proizvod**.
2. Ispunite:
   - **Ime** – naziv proizvoda (obavezno),
   - **Kategorija** – npr. Majice; nudi već korištene kategorije (obavezno),
   - **Cijena** – u eurima, veća od 0 (obavezno),
   - **Adresa u shopu** – dio adrese `/proizvod/...`; **Ako je prazno, radi se iz naziva**,
   - **Opis** – materijal, kroj, upute za pranje (obavezno),
   - **Za** – **Sve (oprema)**, **Žene**, **Muškarci** ili **Unisex (žene i muškarci)**.
3. Pod **Ključne riječi** upišite oznake po skupinama **Materijal**, **Kolekcija**, **Aktivnost**, **Sezona**
   i **Ostale ključne riječi**, odvojene zarezom. Ispod polja piše **Već korištene:** s postojećim oznakama –
   koristite iste nazive da filtri u shopu budu uredni.
4. Pod **Uklapa se s** odaberite do 12 proizvoda koji se prvi prikazuju ispod ovog proizvoda u shopu.
5. Pod **Veličine i boje** upišite redove: **Veličina (npr. M)**, **Boja** i zalihu. Novi red dodaje **Dodaj**,
   ✕ ga uklanja. Za proizvod bez veličina i boja ostavite oba polja prazna (jedan red).
6. Ostavite označeno **Prikaži u shopu** ako proizvod treba odmah biti vidljiv; **Redoslijed** određuje
   poredak u shopu (poredak **Preporučeno**).
7. Kliknite **Spremi**. Poruka: **Proizvod je dodan, sada možeš dodati slike.**

**Dodavanje slika**

1. Otvorite proizvod gumbom olovke (**Uredi proizvod**). Slike se dodaju tek nakon prvog spremanja.
2. Pod **Slike** kliknite **Dodaj** i odaberite datoteke (JPEG, PNG ili WebP do 5 MB, može više odjednom).
3. Strelicama promijenite redoslijed; **prva slika je glavna** (uokvirena). Ikona koša briše sliku.

**Uređivanje i skrivanje**

1. Kliknite olovku uz proizvod, promijenite podatke i kliknite **Spremi** (**Proizvod je spremljen.**).
2. Za privremeno uklanjanje iz shopa isključite **Prikaži u shopu** – proizvod ostaje u administraciji kao
   **Skriven**.

**Brisanje**

1. Kliknite ikonu koša.
2. Potvrdite (**Proizvod se uklanja iz shopa. Postojeće narudžbe ga zadržavaju.**).

Napomene:

- Nazive boja pišite uobičajeno (npr. Crna, Bijela, Tamnoplava, Bordo): shop iz naziva boje crta
  kružić boje i po tome predlaže proizvode koji se slažu. Nepoznata boja prikazuje se šarenim uzorkom.
- Kategorija i naziv utječu na to koju tablicu prikazuje **Vodič za veličine** (npr. „Hlače“, „Tajice“,
  „Tenisice“, „Čarape“ u nazivu ili kategoriji).
- Promjena zalihe u ovom obrascu bilježi se u **Skladištu** kao **Korekcija** (za novi red kao **Početna
  zaliha**). Za robu koja stiže bolje je koristiti **Primka** u Skladištu (vidi 3.5).
- Kad zaliha neke veličine/boje prijeđe s 0 na više, kupci s liste čekanja automatski dobivaju e-mail.

> Slika: prozor Novi proizvod s poljima, ključnim riječima i redovima Veličine i boje.

### 3.5 Skladište (zaliha)

**Gdje:** **Webshop → Skladište**.

Na vrhu su tri pokazatelja: **Komada na zalihi**, **Vrijednost zalihe (prodajne cijene)** i **Niska zaliha
(3 ili manje)**. Tablica ima jedan redak po veličini/boji: **Proizvod** (skriveni proizvodi označeni
**Skriven**), **Veličina / boja**, **Zaliha** (crveno 0, narančasto do 3; ispod, sa satom, broj komada
**u plaćanju** – rezervirani za kupce koji upravo plaćaju, shop ih ne nudi drugima), **Prodano (30 dana)**
(uz zvonce broj kupaca koji **čeka**), **Vrijednost** te gumbi. Potvrdni okvir **Samo niska zaliha** suzuje popis.

**Primka (roba je stigla)**

1. U retku veličine/boje kliknite **Primka**.
2. U prozoru **Promjena zalihe** pod **Vrsta** je odabrano **Primka**.
3. Upišite **Komada** koliko je stiglo; ispod se prikazuje **Nova zaliha**.
4. Po želji upišite **Napomena** (npr. broj računa dobavljača).
5. Kliknite **Spremi** (**Zaliha je spremljena.**).

**Otpis (oštećena ili izgubljena roba)**

1. Kliknite olovku (**Promjena zalihe**) i pod **Vrsta** odaberite **Otpis**.
2. Upišite **Komada** za otpis i napomenu, pa **Spremi**. Zaliha ne može pasti ispod nule.

**Korekcija (nakon brojanja)**

1. Kliknite olovku; **Vrsta** je **Korekcija**.
2. U **Prebrojano stanje** upišite stvarni broj komada (ne razliku).
3. Kliknite **Spremi**.

**Povijest**

1. Kliknite ikonu sata (**Povijest**).
2. Prikazuju se sve promjene: **Datum**, **Vrsta** (**Početna zaliha**, **Primka**, **Korekcija**, **Otpis**,
   **Prodaja**, **Povrat**), **Promjena**, **Zaliha** nakon promjene i **Napomena** (za prodaje i povrate broj
   narudžbe) te tko je promjenu napravio.

> Napomena: **Prodaja** i **Povrat** bilježe se automatski (plaćena narudžba, otkazivanje ili puni povrat
> neposlane narudžbe). Ručno se mogu unijeti samo **Primka**, **Otpis** i **Korekcija**.

> Slika: Skladište s pokazateljima i prozorom Promjena zalihe.

### 3.6 Promo kodovi

**Gdje:** **Webshop → Promo kodovi**. (**Kupac upisuje kod u košarici.**)

Tablica prikazuje **Promo kod** (s napomenom), **Popust**, **Proizvodi**, **Vrijedi** (od–do ili **Bez
ograničenja**), **Iskorišten** (broj korištenja / najviše i ukupni iznos popusta) i **Status**:

| Status | Značenje |
|---|---|
| **Aktivan** | Kod se može koristiti. |
| **Neaktivan** | Isključen u obrascu. |
| **Još ne vrijedi** | Datum **Vrijedi od** još nije došao. |
| **Istekao** | Datum **Vrijedi do** je prošao. |
| **Iskorišten** | Dosegnut je **Najviše korištenja**. |

**Novi promo kod**

1. Kliknite **Novi promo kod**.
2. **Promo kod** – slova, brojke, `-` i `_`, od 3 do 40 znakova (sprema se velikim slovima, npr. APEX10).
3. **Napomena (samo za vas)** – npr. za koga je kod.
4. **Vrsta popusta** – **Postotak** ili **Iznos u EUR**; zatim **Popust** (vrijedi **na svaki komad**
   odabranih proizvoda).
5. **Proizvodi** – odaberite proizvode ili ostavite prazno (**Svi proizvodi**).
6. Po želji **Vrijedi od**, **Vrijedi do** (datum i vrijeme) i **Najviše korištenja** (prazno = bez ograničenja).
7. Ostavite označeno **Aktivan** i kliknite **Spremi** (**Promo kod je spremljen.**).

**Uređivanje, isključivanje, brisanje**

- Olovka otvara **Uredi promo kod**; za privremeno isključivanje maknite oznaku **Aktivan**.
- Koš briše kod (**Kupci više neće moći koristiti ovaj kod. Postojeće narudžbe ga zadržavaju.**).

Napomene:

- Korištenjem se broje samo plaćene i poslane narudžbe.
- Kod koji je već korišten u narudžbi ne može se preimenovati.
- Promo kod i **Popust za klijente** se ne zbrajaju; za svaki proizvod vrijedi veći.
- Kupcu se nepoznat, neaktivan, istekao i iskorišten kod prikazuju istom porukom („ne postoji ili više ne vrijedi“).

> Slika: prozor Novi promo kod.

### 3.7 Statistika

**Gdje:** **Webshop → Statistika**.

Razdoblje se bira gumbima **7 dana**, **30 dana** i **90 dana**. Pregledi se broje po danu, bez kolačića i bez
podataka o posjetiteljima.

Pokazatelji: **Pregledi stranica**, **Pregledi proizvoda**, **Pregledi košarice**, **Dodano u košaricu**,
**Lista čekanja**, **Plaćene narudžbe** (s brojem **na 100 pregleda proizvoda**) i **Promet**.

- **Pregledi po danu (zelena točka: narudžbe)** – stupčasti prikaz; prelaskom mišem vidi se datum, broj
  pregleda, narudžbi i promet.
- **Proizvodi** – po proizvodu: **Pregledi**, **U košaricu**, **Favoriti**, **Spremljeno** (favoriti članova na
  računima), **Čeka**, **Prodano** i **Prodano / pregledi**. Klik na naslov stupca sortira tablicu.
- **Lista čekanja** – rasprodane veličine/boje sa zahtjevima „Javi mi kad bude dostupno“: **Proizvod**,
  **Veličina / boja**, **Čeka**, **Od**, **Zaliha**. Ako je zaliha veća od 0, a ljudi i dalje čekaju, piše
  **na zalihi, e-mail nije poslan** (e-mail se šalje samo kad zaliha prijeđe s 0 na više).

> Napomena: otkazane narudžbe i narudžbe s vraćenim novcem ne ulaze u prodaju.

> Slika: Statistika s pokazateljima i grafom pregleda po danu.

### 3.8 Postavke shopa

**Gdje:** **Webshop → Postavke shopa**.

| Polje | Opis |
|---|---|
| **Dostava BoxNow** | Cijena dostave u eurima. |
| **Besplatna dostava od** | Iznos proizvoda (nakon popusta) od kojeg je dostava besplatna. |
| **Popust za klijente** | Postotak (0–90) za klijente studija prijavljene u shop; 0 isključuje popust. |
| **E-mail za narudžbe** | Prima nove narudžbe, BoxNow naljepnice, poruke s kontakt obrasca i upozorenja o plaćanjima (povrati, sporovi). |

**Izmjena postavki**

1. Upišite nove vrijednosti. **Prazna polja koriste vrijednost prikazanu sivo** (zadana vrijednost).
2. Kliknite **Spremi** (**Postavke shopa su spremljene.**).

> Napomena: promjene vrijede za nove košarice i narudžbe; već plaćene narudžbe zadržavaju svoje iznose.
> Popust za klijente u shopu se kupcima prikazuje kao „popust za članove“.

---

## 4. Česta pitanja i rješavanje problema

**Kupci**

- **Moram li se registrirati za kupnju?** Ne. Prijava je samo za članove studija (popust, favoriti na računu,
  Moje narudžbe).
- **Ne mogu kliknuti „Naruči i plati karticom“.** Provjerite jeste li odabrali paketomat, prihvatili uvjete i
  uklonili stavke označene **Više nije dostupno**.
- **Nisam dobio/la popust za članove.** Morate biti prijavljeni računom klijenta studija, a popust mora biti
  uključen. Ako koristite i promo kod, vrijedi veći od dva popusta, ne oba.
- **Platio/la sam, ali stranica piše „Plaćanje još nije potvrđeno“.** Pričekajte nekoliko minuta – potvrda
  stiže e-mailom. Ako ne stigne, javite se putem **Kontakt** obrasca.
- **Gdje je moja narudžba?** Status vidite u **Moje narudžbe** (ako ste kupovali prijavljeni). Kad paket stigne
  u paketomat, BoxNow šalje kod na vaš telefon.
- **Favoriti ili košarica su nestali.** Bez prijave čuvaju se samo u tom pregledniku; privatni način rada ili
  brisanje podataka preglednika ih briše.
- **Zaboravio/la sam lozinku.** Promijenite je na https://apex-performance.fit.
- **Želim vratiti proizvod.** Pogledajte **Povrat i reklamacije** (rok 14 dana, obrazac na dnu stranice).

**Administratori**

- **Nova narudžba se ne vidi.** Kliknite **Osvježi**. Neplaćene narudžbe vidljive su tek uz **Prikaži neplaćene**.
- **Nije stigla BoxNow naljepnica.** Provjerite **E-mail za narudžbe** u **Postavke shopa** i neželjenu poštu.
  Ako detalji narudžbe imaju **Pošiljka**, naljepnicu ispišite u BoxNow partnerskom portalu.
- **Narudžba ima narančasti trokut.** Zaliha je bila manja od naručene količine – provjerite robu prije slanja;
  ako je nema, otkažite narudžbu i vratite novac u Stripeu.
- **Gumb „Poslano“ je siv.** Narudžba ima upozorenje na prijevaru ili otvoren spor – riješite ih u Stripeu.
- **Kupcu treba vratiti novac.** Povrat se radi u Stripeu; shop ga sam bilježi. Za poslanu robu, kad stigne
  natrag, unesite **Primka** u Skladištu.
- **Kupci s liste čekanja nisu dobili e-mail.** E-mail se šalje samo kad zaliha prijeđe s 0 na više i proizvod
  je prikazan u shopu. Pogledajte **Statistika → Lista čekanja**.
- **Proizvod se ne vidi u shopu.** Provjerite je li uključeno **Prikaži u shopu** i radite li u pravoj
  administraciji (test i produkcija imaju odvojene baze).
