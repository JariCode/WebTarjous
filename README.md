# WebTarjous

Geneerinen tarjouslaskuri verkkopalveluille. Täytä tarjoajan ja asiakkaan tiedot sekä tarjousrivit, katso tarjous esikatseluna ja tulosta se PDF:ksi selaimen omalla tulostuksella.

## Ominaisuudet

- Tarjoajan, asiakkaan ja tarjouksen perustiedot, voimassaolo ja laskettu päättymispäivä
- Rivit kahdessa osassa: Työ ja palvelut sekä Muut kulut
- Muut kulut joko sisältyvät hintaan tai asiakas maksaa ne itse (näytetään erikseen arviona)
- Vapaa ALV-prosentti riveittäin, yhteenveto kannoittain
- ALV 0 % -peruste tarjoukseen, kun 0 %:n rivejä on
- Rahat lasketaan sentteinä kokonaislukuina
- Esikatselu paperina ja A4-tulostus PDF:ksi
- Toimii puhelimella ja näppäimistöllä

## Tietosuoja

Tiedot tallentuvat vain selaimen välilehden sessionStorageen ja poistuvat, kun välilehti suljetaan. Sovelluksessa ei ole taustapalvelinta, ulkoisia rajapintoja, kirjautumista, mainoksia eikä seurantaa.

## Tekniikat

- React ja TypeScript
- Vite
- oxlint
- Pelkkä CSS, ei ulkoisia fontteja tai kirjastoja

## Käynnistys

```bash
npm install
npm run dev
```

Tuotantoversio:

```bash
npm run lint
npm run build
npm run preview
```

Valmis sivusto syntyy `dist`-kansioon.
