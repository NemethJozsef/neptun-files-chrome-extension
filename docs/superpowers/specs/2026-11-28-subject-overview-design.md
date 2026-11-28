# Tantárgyi áttekintő nézet – jóváhagyott terv

## Cél

A fájlkezelő bal oldali navigációja csak a közösségitér-csoportokat/féléveket és a tantárgyakat mutassa. A kiválasztott tantárgy jobb oldalon egyetlen összesített táblában jelenítse meg valamennyi kurzusának és dokumentummappájának fájljait.

## Jóváhagyott felület

- A bal oldali hierarchia: csoport vagy félév → tantárgy. Kurzus- és mappaszint nem jelenik meg.
- Betöltés után az első elérhető tantárgy legyen kiválasztva; a félév/csoport ágak alapból legyenek nyitva.
- A tantárgyi nézet táblája tartalmazza a `Név`, `Kurzus`, `Mappa`, `Típus`, `Méret`, `Feltöltve` oszlopokat és a letöltési műveletet.
- Több kurzuscsoport esetén a tábla fölött dinamikusan jelenjen meg az `Összes` gomb és minden tényleges kurzuskód külön szűrőgombja, fájldarabszámmal. Egyszerre egy szűrő aktív.
- Egyetlen kurzuscsoportnál külön kurzusszűrő sor nem szükséges.
- Az alapértelmezett rendezés feltöltési dátum szerint csökkenő, vagyis a legújabb fájl van felül.
- Választható rendezések: feltöltési dátum szerint újabb/régebbi elöl, valamint név szerint A–Z/Z–A. A `Név` és `Feltöltve` fejléc is kapcsolja a saját rendezési irányát.
- A globális keresés a fájlnév mellett a kurzuskódra, mappanévre és leírásokra is szűrjön.
- A letöltés és a dinamikus, felhasználónként eltérő Neptun-adatbetöltés változatlan marad.

## Megközelítések

1. **Összesített tantárgynézet – kiválasztva.** Egy táblában minden fájl, külön kurzus- és mappaoszloppal, dinamikus kurzusszűrőkkel. Ez adja a legjobb áttekintést, miközben nem duplikálja a navigációt.
2. **Kurzusonkénti blokkok.** Gyorsan olvasható kevés fájlnál, de hosszú és szétszórt nagy tárgyaknál.
3. **Kurzusfülek.** Tiszta, de az összesített nézet és a fa szerepét részben megismétli.

## Korlátok és nem célok

- Nem változik a Neptun API-adatmodellje vagy a közvetlen Chrome-letöltés.
- Nem kerül kurzus- vagy tantárgyazonosító a forrásba.
- Nem készül külön mappanézet; a mappa a táblázat egyik szűrhető információs oszlopa.
- A jóváhagyott vizuális referencia: `assets/design/neptun-file-browser-subject-overview-v2.png`.
