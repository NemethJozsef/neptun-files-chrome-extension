# Biztonsági szabályzat

A Neptun GDE fájlkezelő nem hivatalos, kísérleti Chrome-bővítmény, nem a Gábor Dénes Egyetem vagy a Neptun hivatalos terméke. A biztonsági bejelentéseket komolyan vesszük, mert a bővítmény a bejelentkezett Neptun-munkamenettel dokumentumokat listáz és tölt le.

## Támogatott verzió

Jelenleg nincsenek címkézett kiadások. Csak a `main` ág legfrissebb állapota és az abban található `dist` csomag támogatott. Korábbi commitok, módosított változatok és külső forkok nem támogatottak.

## Sérülékenység bejelentése

Ha elérhető, használd a GitHub privát sérülékenység-bejelentési lehetőségét a repó **Security** oldalán. A bejelentés lehetőleg tartalmazza:

- az érintett commitot vagy komponenst;
- a lehetséges hatást és a szükséges előfeltételeket;
- biztonságosan reprodukálható lépéseket, kizárólag teszt- vagy kitakart adatokkal;
- a Chrome és az operációs rendszer verzióját;
- az esetleges javítási javaslatot.

Ha a privát bejelentés nem érhető el, nyiss egy `Biztonsági kapcsolatfelvétel` című publikus issue-t a sérülékenység részletei nélkül. A részleteket, működő exploitot vagy érzékeny bizonyítékot ne tedd közzé issue-ban, pull requestben, discussionben vagy képernyőképen.

Soha ne küldj be:

- Neptun-felhasználónevet vagy jelszót;
- hozzáférési tokent, `Authorization` fejlécet, sütit vagy teljes munkamenet-adatot;
- hallgatói vagy oktatói személyes adatot;
- valódi kurzusdokumentumot, fájltartalmat vagy érzékeny fájlnevet;
- kitakarás nélküli Neptun-képernyőképet vagy hálózati naplót.

Nincs vállalt válaszadási vagy javítási határidő. A nyilvános közzététel előtt adj megfelelő időt a hiba reprodukálására, értékelésére és javítására.

## Biztonsági határok

- A bővítmény kizárólag a `https://neptun.gde.hu` címen működik, és csak a bejelentkezett felhasználó Neptun-jogosultságaival elérhető adatokat kérheti le.
- A bővítmény nem működtet külső szervert, és nem használ telemetriát vagy analitikát. A Chrome és a Neptun saját előzményei, gyorsítótárai és naplói ettől még tartalmazhatnak adatokat.
- A Neptun hozzáférési tokenjét, az `Authorization` fejlécet és a munkamenethez tartozó adatokat tilos naplózni, URL-be tenni vagy hibabejelentéshez csatolni.
- A letöltött dokumentumok a felhasználó eszközére kerülnek; azok biztonságos tárolása és továbbítása a felhasználó felelőssége.
- A `dist` mappa telepíthető buildet tartalmaz. Csak a hivatalos repóból származó, ellenőrzött változatot telepítsd.
- A GDE Neptun rendszerében talált, a bővítménytől független sérülékenységet az intézmény megfelelő csatornáján jelentsd. Ne teszteld más felhasználó adataival, és ne próbálj jogosulatlan hozzáférést szerezni.
