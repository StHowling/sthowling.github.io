# sthowling.github.io

Personal homepage of Tianyao Shi. It's plain HTML, CSS and a little JavaScript, with no build step and no Jekyll. GitHub Pages serves the files as they are, and `.nojekyll` tells it not to run Jekyll.

## Files

- `index.html`: all page content. Edit it directly to add news, papers or honors. The icons at the top of `<body>` are an inline SVG sprite.
- `assets/site.css`: styles. Colours and fonts are set at the top.
- `assets/meter.js`: the live estimate of what a visit costs. Electricity comes from data transferred (Sustainable Web Design Model v4) and the whole device's power while the page is visible (20 W for a laptop or desktop, 1.5 W for a phone or tablet). Carbon, water and biodiversity follow the operational model of [BIRDS](https://github.com/TianyaoShi/BIRDS): the per-kWh grid intensities of Table 1 (California, United Kingdom, France, Norway) and ReCiPe 2016 factors at 100 years (Table 4).
- `assets/fonts/`: self-hosted font subsets (see the README there).
- `icons/tianyao-shi-photo/web/`: favicons and web manifest made from the portrait with the icon-creator plugin, linked from the `<head>` of `index.html` and `404.html`.
- `images/`, `pdf/`: portrait (`android-chrome-512x512.png` is the original and the link-preview image; `portrait-360.webp` is shown on the page), certificates, CV.
- `404.html`: sends the old `/about/` addresses to the homepage.
- `google_scholar_crawler/`: optional citation crawler used by the GitHub Action. The page doesn't use it.

Dimension, pathway, mail and arrow icons are Material Design Icons (Apache 2.0), taken through the figkit icon library; the Google Scholar, GitHub and LinkedIn marks are from Simple Icons (CC0).

## Preview locally

```sh
python -m http.server 8000
```

Then open http://localhost:8000. The meter only counts transferred bytes when the page is served over HTTP, so opening `index.html` directly shows time-based estimates only.

## Adding a paper

Copy an `<li>` inside `<ol class="pubs">` and change the venue, title, authors and links. If the paper measures energy, carbon, water or biodiversity, also add a row to the research map (`<div class="map">`), marking the dimensions it covers with `class="cell on" data-dim="…"`.
