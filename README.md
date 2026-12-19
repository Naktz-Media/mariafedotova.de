# mariafedotova.de

Website für Maria Fedotova, Gestalttherapeutin in Köln. Statische Seiten in Deutsch, Englisch und Russisch, ohne Framework und ohne Cookies. Die Adressen der alten Website bleiben gleich.

## Ändern und bauen

Texte in `content/` oder `tools/texte.mjs` ändern, dann `node tools/build.mjs`. Die HTML-Dateien werden dabei neu geschrieben, also nicht von Hand bearbeiten. Aussehen: `css/site.css`, Verhalten: `js/site.js`.

Vorschau: `python -m http.server 5180`, dann http://localhost:5180 öffnen.

Das Kontaktformular hat keinen Server: Es öffnet das E-Mail-Programm mit der fertigen Nachricht.

## Inhalte

- `content/site.json`: Name, Kontakt, Angebote, alte URLs, Farben und Schriften
- `content/google-bewertungen.json`: Google-Rezensionen im Original und übersetzt, Namen als Initialen
- `content/de`, `content/en`, `content/ru`: alle Seitentexte in drei Sprachen, mit SEO-Titel und Beschreibung
- `assets/logo`, `assets/maria`, `assets/natur`: Logo und Bilder in höchster verfügbarer Auflösung

Nicht übernommen: Platzhalterseiten der alten Vorlage (Angebot, Video, Links, Landingpage) und deren Beispielbilder.

`assets/logo/logo.svg` ist die überarbeitete Fassung des Logos (Name in Bebas Neue, die unteren Kanten tauchen in drei Wellen ein; Entwurf mit Nano Banana, als Vektor neu gezeichnet), `logo-footer.svg` ist das alte Logo in überarbeiteter Form für den Fuß der Seite, `logo-name.svg` ist nur der Name ohne Wellen (Fuß auf dem Handy), `beruf-de.svg`/`beruf-en.svg` die Berufsbezeichnung darunter (Bebas Neue, dünner gezeichnet), `logo-original.svg` und `logo-maria-fedotova.jpg` sind die ursprüngliche.

Fotos, Logo und Texte gehören Maria Fedotova bzw. den jeweiligen Urhebern. Keine freie Lizenz.

## Fotos von Pexels (in `img/`)

- `wasser`: https://www.pexels.com/photo/8025870/
- `haende`: https://www.pexels.com/photo/8260575/
- `schritt-1`: https://www.pexels.com/photo/3771117/
- `schritt-2`: https://www.pexels.com/photo/6633771/
- `grenzen`: https://www.pexels.com/photo/5709914/
- `austausch`: https://www.pexels.com/photo/6135186/
- `schritt-5`: https://www.pexels.com/photo/36314201/
- `paar-strand`: https://www.pexels.com/photo/6075215/
- `paar-gespraech`: https://www.pexels.com/photo/4045744/

Alle anderen Fotos in `img/` sind echte Fotos von Maria aus `assets/maria`. Generierte Bilder werden nicht verwendet. Schriften: Playfair Display und Onest (OFL, Lizenzen in `fonts/`).
Das Foto auf dem ersten Bildschirm ist `assets/maria/portrait-blazer-orange.png`: das gelieferte `portrait-blazer.webp` mit einem warmen Praxisraum als Hintergrund (LetzAI, Seedream 5.5); das Gesicht ist unverändert aus dem Original.

## Bilder der alten Website

| Datei | Größe | Name auf der alten Website |
|---|---|---|
| `assets/logo/logo-maria-fedotova.jpg` | 1366×768 | `Logo-Welle.jpg` |
| `assets/logo/logo-welle-icon.jpg` | 512×512 | `cropped-Logo-Welle.jpg` |
| `assets/maria/portrait-studio.jpg` | 3003×2341 | `Profilfoto-its-complicated.jpg` |
| `assets/maria/sitzend-studio.jpg` | 4000×6000 | `maria-fedotova-gestalltherapie-in-koeln.jpg` |
| `assets/maria/portrait-studio-nah-quer.jpg` | 1920×1080 | `Design-ohne-Titel.jpg` |
| `assets/maria/portrait-studio-1000.jpg` | 1000×800 | `Design-ohne-Titel-1.jpg` |
| `assets/maria/sitzend-studio-1200.jpg` | 1200×1600 | `Design-ohne-Titel-2.jpg` |
| `assets/maria/mit-tasse-sofa.jpg` | 1200×1600 | `Design-ohne-Titel-3.jpg` |
| `assets/maria/feld-profil.jpg` | 1000×800 | `Design-ohne-Titel-4.jpg` |
| `assets/maria/feld-mit-stuhl.jpg` | 1000×800 | `Design-ohne-Titel-5.jpg` |
| `assets/maria/blumenkranz.jpg` | 1200×1600 | `Design-ohne-Titel-6.jpg` |
| `assets/maria/regenschirm.jpg` | 1920×1080 | `Design-ohne-Titel-15.jpg` |
| `assets/maria/regenschirm-nah.jpg` | 1920×1080 | `Design-ohne-Titel-16.jpg` |
| `assets/maria/hero-startseite-desktop.png` | 1672×941 | `maria-fedotova-gestalttherapie-koeln-hero.png` |
| `assets/maria/hero-startseite-handy.png` | 941×1672 | `maria-fedotova-gestalttherapie-koeln-hero-handy.png` |
| `assets/maria/404-bogen.png` | 1536×1024 | `maria-fedotova-gestalttherapie-not-found.png` |
| `assets/maria/404-seite.png` | 1717×916 | `maria-fedotova-gestalttherapie-not-found-seite.png` |
| `assets/natur/hero-paartherapie-desktop.png` | 1717×916 | `maria-fedotova-gestalttherapie-interkulturelle-paartherapie-hero.png` |
| `assets/natur/hero-paartherapie-handy.png` | 941×1672 | `maria-fedotova-gestalttherapie-handyhero3-interkulturelle-paartherapie.png` |
| `assets/natur/hero-paartherapie-handy-2.png` | 943×1668 | `maria-fedotova-gestalttherapie-handyhero2-interkulturelle-Paartherapie.png` |
| `assets/natur/moewen-felsen-handy.png` | 941×1671 | `maria-fedotova-gestalttherapie-handyhero-interkulturelle-paartherapie.png` |
| `assets/natur/moewen-felsen-unsplash-richard-lin.jpg` | 4496×3000 | `richard-lin-mSbivkHRXLI-unsplash.jpg` |
| `assets/natur/moewe-strand-unsplash-fernandes-felipe.jpg` | 5184×3456 | `fernandes-felipe-fQu0rUKbYUY-unsplash.jpg` |
| `assets/natur/spuren-im-sand.jpg` | 1920×1080 | `Design-ohne-Titel-7.jpg` |
| `assets/natur/feldweg.jpg` | 1920×1080 | `Design-ohne-Titel-8.jpg` |
| `assets/natur/feldweg-himmel.jpg` | 1920×1080 | `Design-ohne-Titel-14.jpg` |
| `assets/natur/berge.jpg` | 1920×1080 | `Design-ohne-Titel-9.jpg` |
| `assets/natur/wald-von-oben.jpg` | 1920×1080 | `Design-ohne-Titel-10.jpg` |
| `assets/natur/waldweg.jpg` | 1920×1080 | `Design-ohne-Titel-11.jpg` |
| `assets/natur/duenen-sonnenaufgang.jpg` | 1920×1080 | `Design-ohne-Titel-12.jpg` |
| `assets/natur/huegelweg.jpg` | 1920×1080 | `Design-ohne-Titel-13.jpg` |
