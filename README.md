# Holm Felt

iPad-feltaftale til en sælger i affaldsbranchen. Erstatter papiraftalen hos kunden.

Sælgeren opretter en kunde, vælger samarbejdsaftale eller kontrakt, tilføjer containere med type, antal og pris, placerer dem på et luftfoto og tager underskrift på stedet eller senere.

## Kør

```bash
npm install
npm run dev
```

Appen lytter på port 8080.

## Skærme

1. Kladder og Ny aftale
2. Aftale: type, kontakt, leveringsadresse, containerlinjer
3. Placering: luftfoto og nummererede markører der kan trækkes
4. Underskrift nu eller senere

Eksempeldata er fiktive og danske. Luftfoto ligger som `public/sites/*.jpg` (gård, værksted, villa, hotelgård). De binære billeder er ikke med i dette repo, hvis de mangler.

## Stack

TanStack Start, React, Tailwind. Ingen login. Aftaler gemmes i browserens localStorage.
