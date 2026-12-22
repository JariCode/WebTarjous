# WebTarjous

Tarjouslaskuri verkkopalveluille. Täytä tarjoajan ja asiakkaan tiedot sekä tarjousrivit, katso valmis tarjous esikatseluna ja tulosta se PDF:ksi selaimen omalla tulostuksella.

## Ominaisuudet

- Tarjoajan ja asiakkaan tiedot sekä oma logo
- Tarjouksen numero, päiväys ja voimassaolo päivinä, päättymispäivä lasketaan valmiiksi
- Työ ja palvelut sekä muut kulut omina osinaan
- Muut kulut joko sisältyvät hintaan tai asiakas maksaa ne itse
- ALV-prosentti riveittäin, myös 0 % ja sen peruste
- Esikatselu näyttää täsmälleen saman kuin PDF
- Toimii tietokoneella ja puhelimella, myös sovelluksena (PWA)

## Tietosuoja

Tiedot tallentuvat vain selaimen välilehteen ja poistuvat, kun välilehti suljetaan. Sovelluksessa ei ole taustapalvelinta, kirjautumista, mainoksia eikä seurantaa.

## Tekniikat

- React ja TypeScript
- Vite
- oxlint

## Käynnistys

```bash
npm install
npm run dev
```

Tuotantoversio:

```bash
npm run lint
npm run build
```

Valmis sivusto syntyy dist-kansioon.
