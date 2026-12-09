# Halal Check

A small installable web app: scan a barcode or search a product, restaurant or store and see whether it is halal certified, with the source for every answer.

- `data.js`: curated list of chains, stores and brands, each with a source and check date.
- `app.js`: live product lookup through the free [Open Food Facts](https://world.openfoodfacts.org) API (barcode and name search), ingredient checks, camera scanning (native BarcodeDetector on Android, bundled ZXing elsewhere).
- `sw.js` + `manifest.webmanifest`: add-to-home-screen and offline use of the checked list.

Static files only: host on any static host (GitHub Pages, Firebase Hosting, Cloudflare Pages, Netlify). The camera needs HTTPS.

This is a reference tool, not a certifier. Product data from Open Food Facts is under the ODbL.
