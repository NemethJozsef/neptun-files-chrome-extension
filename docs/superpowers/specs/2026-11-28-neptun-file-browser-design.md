# Neptun fájlkezelő – műszaki terv

## Cél

Egy kizárólag helyileg telepített Chrome-bővítmény készüljön a felhasználó saját Neptun-fiókjához. A bejelentkezett `neptun.gde.hu` munkamenetből egyetlen gombnyomással külön böngészőlapon jelenjen meg a tantárgyak, kurzuscsoportok, dokumentummappák és fájlok áttekinthető fája.

## Ellenőrzött kiindulási helyzet

- A közösségi terek lapozva kérhetők le; a vizsgálat idején 19 térből 16 volt kurzus.
- A tértípusok és a kötelező térkategória az aktuális munkamenet `GetVirtualSpaceSearchParameters` válaszából származnak. A bővítmény nem tartalmaz felhasználóhoz vagy korábbi félévhez kötött tér- és típusazonosítókat.
- A 16 kurzus 6 tantárgyhoz tartozott, összesen 44 mappával és 128 fájllal.
- A kurzus, mappa és fájl adatai strukturált JSON-válaszokból érkeznek.
- A fájlokhoz név, azonosító, méret, feltöltési dátum, letöltésszám és leírás érhető el.
- Az API egyszerű, sütialapú `fetch` hívást 401 válasszal utasít el. A Neptun `sessionStorage` tárolójában lévő `access_token` Bearer fejléccel használható.
- A kurzusazonosítók változhatnak; ezeket minden frissítéskor újra le kell kérni.

## Felhasználói döntések

- Az első változat csak a felhasználó saját gépén legyen elérhető.
- A bővítmény ne kerüljön Chrome Web Store-ba.
- A fájlkezelő külön böngészőlapon nyíljon meg.
- Az első változat célja az áttekintés, a keresés és az egyes fájlok közvetlen letöltése.

## Megközelítések

1. **Külön fájlkezelő lap – kiválasztva.** Nagy, stabil munkaterületet ad a mappafának és a fájltáblának, miközben a Neptun eredeti felülete érintetlen marad.
2. **Neptunba ágyazott panel.** Közvetlenebb, de szűkebb és érzékenyebb a Neptun DOM-változásaira.
3. **Chrome oldalsáv.** Mindig elérhető, de kevés helyet ad a hosszú tárgy- és fájlneveknek.

## Terjedelem

### Benne van

- Manifest V3 Chrome-bővítmény.
- Helyi, kicsomagolt telepítés.
- Neptun-oldalon megjelenő „Fájlkezelő” gomb és a bővítmény eszköztárikonjának kattintása.
- Külön fájlkezelő lap.
- Fa: félév → tantárgy → kurzuscsoport → dokumentummappa, valamint külön „Egyéb közösségi terek” ág.
- Fájltábla névvel, típussal, mérettel és feltöltési dátummal.
- Tantárgy-, mappa- és fájlnév szerinti keresés.
- Egy fájl közvetlen, Chrome által kezelt letöltése látható haladással.
- Kézi frissítés, betöltési állapot, részleges hibák és lejárt munkamenet jelzése.

### Nincs benne az első változatban

- Tömeges, mappánkénti vagy tantárgyankénti letöltés.
- Automatikus bejelentkezés.
- Chrome Web Store publikálás vagy más felhasználók támogatása.
- Külső szerver, analitika vagy telemetria.
- Neptun-adatok módosítása.
- Tartós offline fájllista.

## Biztonsági követelmények

- A token a Neptun oldal MAIN world környezetében olvasható ki, és letöltéskor csak átmenetileg kerül a service worker memóriájába a natív Chrome-letöltés Authorization fejlécéhez.
- A bővítmény nem menti a tokent saját tartós tárolóba, naplóba vagy a fájlkezelő oldal állapotába. A Chromium a natív letöltés belső állapotában lemezre írhatja a kérési fejlécet, különösen folyamatban lévő vagy megszakadt letöltésnél.
- A service worker a `chrome.scripting.executeScript` API-val indít önálló, hitelesített olvasási műveletet a bejelentkezett Neptun-lapon.
- Csak a strukturált kurzus-, mappa- és fájladatok kerülnek vissza a bővítményhez.
- A bővítmény kizárólag `https://neptun.gde.hu/*` hostengedélyt kap.
- A bővítmény nem tartalmaz távoli kódot és nem küld adatot külső címre.

## Architektúra

### Háttérfolyamat

A Manifest V3 service worker megnyitja vagy fókuszálja a fájlkezelő lapot, megkeresi a bejelentkezett Neptun-lapot, és a MAIN world környezetben futtatja a Neptun API-klienst. A kliens kiolvassa a munkamenet tokenjét, lekéri az aktuális kurzusazonosítókat, majd korlátozott párhuzamossággal bejárja a mappákat és fájlokat.

### Tartalmi szkript

A content script egy visszafogott „Fájlkezelő” gombot helyez el a Neptun oldal jobb alsó részén. A gomb csak üzenetet küld a service workernek; hitelesítési adatot nem kezel.

### Fájlkezelő lap

A React-alapú bővítményoldal bal oldalon a hierarchiát, jobb oldalon a kiválasztott mappa fájljait mutatja. Az adatok csak memóriában élnek, az oldal bezárásakor eltűnnek. Az üres kurzuscsoportok halványan, „Nincs dokumentum” állapottal jelennek meg, hogy a kép teljes maradjon.

### Fájlművelet

Letöltéskor a service worker a `chrome.downloads.download()` API-val közvetlen POST kérést indít a Neptun letöltési végpontjára. A Chrome azonnal felveszi a műveletet a letöltési listába, lemezre streameli a választ, és megjeleníti a haladást. A bővítmény nem készít memóriában teljes Blob-másolatot.

## Adatmodell

- `TermNode`: félév neve és tantárgyai.
- `SubjectNode`: tantárgy neve, tantárgykódja és kurzusai.
- `CourseNode`: kurzus neve, kurzuskódja, aktuális `virtualSpaceId` értéke és mappái.
- `FolderNode`: mappaazonosító, név, méret, módosítási idő és fájlok.
- `FileNode`: fájlazonosító, név, méret, feltöltési idő, típus, letöltésszám és leírás.

A tantárgyi csoportosítás a Neptun kurzusnévben szereplő tantárgykód és félév alapján történik. Ha egy kurzusnév nem felel meg az ismert mintának, a kurzus „Egyéb kurzusok” csoportba kerül. A nem kurzus típusú terek „Egyéb közösségi terek” alatt jelennek meg; adat nem veszhet el.

## Felület és vizuális rendszer

A jóváhagyás helyett autonóm kivitelezésre adott felhatalmazás alapján a vizuális irányt a készítő rögzíti. Referencia: `assets/design/neptun-file-browser-concept.png`.

- Valódi fehér főfelület, nagyon halvány hidegszürke oldalsáv.
- Mélykék szöveg és visszafogott Neptun-kék interakciós szín.
- Kétpaneles elrendezés, körülbelül 30/70 arányban.
- Nyitott lista- és táblastruktúra, fölösleges kártyák nélkül.
- Egységes körvonalas ikonok.
- Jól látható billentyűfókusz, hover és kijelölt állapot.
- Szűkebb képernyőn az oldalsáv a fájltábla fölé kerül.

## Betöltés és hibakezelés

- Megnyitáskor automatikus adatbetöltés indul.
- A kurzuslista addig lapozódik, amíg a következő oldal rövidebb a lapméretnél.
- A mappa- és fájlkérések korlátozott párhuzamossággal futnak.
- A fejléc százalék helyett érthető állapotot mutat: „Kurzusok betöltése”, „Dokumentumok betöltése”, „Kész”.
- 401 vagy hiányzó token esetén a felület kéri a felhasználót, hogy jelentkezzen be a Neptunba, majd nyomja meg a Frissítés gombot.
- Egy tér hibája nem rejti el a sikeresen betöltött adatokat; az érintett térnél hiba jelenik meg, a fejléc Frissítés gombja pedig újrapróbálja a teljes, aktuális listát.

## Elfogadási feltételek

- A kicsomagolt bővítmény helyileg betölthető Chrome-ba.
- A Neptun-lapon és az eszköztárikonról is megnyitható a fájlkezelő.
- Bejelentkezett munkamenetben a fájlfa a jelenlegi Neptun-adatokból épül fel.
- A token csak közvetlen letöltéskor hagyja el a Neptun-lap végrehajtási környezetét, és kizárólag a service workerből a Chrome natív letöltési kérésének Authorization fejlécébe kerül.
- A keresés a teljes betöltött fában működik.
- A kiválasztott mappa fájljai pontos metaadatokkal jelennek meg.
- Egy fájl közvetlenül letölthető, a Chrome letöltési felületén látható haladással.
- Lejárt munkamenet és részleges lekérési hiba érthetően jelenik meg.
- Nincs külső hálózati cél, telemetria vagy tartós hitelesítési adat.

## A kivitelezőre bízott részletek

- A kisebb komponensek pontos felosztása.
- Az ikoncsomag és a pontos térközök a koncepcióhoz igazítva.
- A kérési párhuzamosság biztonságos, kisméretű értéke.
- A fájltípusok vizuális jelölése és a hosszú nevek tördelése.
