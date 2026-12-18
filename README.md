# RosterEase Website

Static Astro site for [rosterease.app](https://rosterease.app). The site uses local assets, system fonts, CSS and small browser scripts. It has no analytics or client framework.

## Develop and verify

Use the Node 24 version pinned in `mise.toml`.

```sh
mise exec -- npm ci
mise exec -- npm run dev
```

To preview the static site instead:

```sh
mise exec -- npm run build
mise exec -- npm run preview
```

`check:a11y` builds all pages, checks landmarks and image alternatives, validates local links and sitemap coverage, and measures theme-token contrast. It is a static guard, not a complete accessibility audit. Also check keyboard navigation, narrow layouts, both colour themes and reduced motion in a browser.

The build outputs to `dist/`. A push to `main` or a manual run of `.github/workflows/gh-pages.yml` publishes to GitHub Pages after `check:a11y` and `check:motion`. A local build does not publish anything.

## Pages

- `/`: Shifts and Visits side by side, with three tasks per mode. `/#shifts` and `/#visits` open the corresponding tour.
- `/app`: iPad and iPhone Duo examples, Smart Import, privacy, What’s new in 1.2 and the Free and Plus plans.
- `/beta`: optional TestFlight signup and feedback guidance.
- `/on-device`: local processing and optional data-sharing destinations.
- `/help`: search the titles and written steps from `src/lib/guides.ts` locally. Keep every guide slug. The app links to each one from `Sources/Shared/HelpArticleLink.swift`.
- `/contact`, `/privacy`, `/terms`: support, policy and Apple standard EULA information.
- `/credits`: sources and licences for the App Store artwork and the moving phones.

Keep `public/sitemap.xml` in sync with public routes. Page links, canonical metadata, and sitemap entries use trailing slashes to avoid GitHub Pages redirects. Canonical metadata always uses the configured production origin, including in local previews. The branded `404.html` recovery page is excluded from indexing and the sitemap. Main navigation and walkthrough links prefetch on hover or touch through Astro.

## Screenshots for 1.2

`public/media/1.2/screenshots.zip` is the [approved App Store export](https://ampcode.com/threads/T-01a27719-52f0-7672-b67a-ee106207b6fe) (SHA-256 `d8e7c564cb57ec6137e32c1d3637f90369eb34de9f19b5a6e91df5eedeb0a407`). The archive’s `pack/plan.json` maps the Australian, UK and US listings to the full-resolution images. The six JPEG previews use the same files.

The tour and app page use the device layers in `src/assets/rosterease/screenshots/1.2/`. They show real app screens with fictional schedules in Apple’s device models. The Siri and checklist examples use the full captures behind the close-ups. `og-image.png` is a crop of `pack/header/frame-01.png`. The earlier design notes, social preview and capture manifests in this repo document previous releases.

Astro generates responsive WebP previews. The tour moves to the next task every 5 seconds while it’s on screen. A pointer or keyboard focus inside it pauses the tour, and selecting anything stops it. Reduced motion keeps it still. Select a task, use the arrows under the phone, swipe on a touch screen or use the arrow keys to change screens. A mouse click on a phone always opens it. Open an image for the full-size view. The photo, hours and checklist examples also offer the cream App Store close-ups.

The device’s time zone selects the wording and artwork: Australian and New Zealand zones use Australian English, UK zones use British English and the Americas use US English. Other zones fall back to the first Australian, UK or US region in the browser’s language preferences, then Australian English. There is no region picker. No location service, storage or cookie is involved.

`RegionalText.astro` marks the words that change in product copy and help. Keep app labels in `**bold**` in guides so they stay verbatim. Transcripts and legal pages stay as published. Apple chooses the storefront independently of the website setting.

### Narrated help guides

All 16 help articles include task walkthroughs from the [21-guide review catalogue](https://ampcode.com/artifacts/rosterease-narrated-support-guide-library-d445fea6-caa4-4198-9681-1ebf37426a63). The catalogue retains capture receipts, production packs and the accepted scripts. New footage was recorded against app `origin/main` at [28b65585](https://github.com/thesammykins/rosterease/commit/28b655854e31f4493848411e2777dc5e3ecf589a); the accepted absence and visit-note guides are unchanged.

`src/assets/rosterease/support-guides/catalogue.json` maps each task to its article and records the SHA-256 of the reviewed MP4, captions, poster and transcript. MP4s and WebVTT captions live in `public/media/help/narrated/<id>/`; source posters and verbatim transcripts live beside the catalogue. Only website delivery assets are included, not production archives or voice stems. Astro optimises the posters to WebP at build time.

Written instructions come first. `NarratedGuide.astro` lists the 1.1.1 videos below the steps, with a transcript for each. Opening a video starts playback in a native dialog with controls, English captions, a transcript and an AI narration disclosure. Closing the dialog pauses playback. The page does not preload video. Guides and the privacy policy share a contents sidebar that collapses on phones.

These are scoped demonstrations, not a spoken replacement for each article. Siri, location review and Live Activities show setup, not a Siri invocation, physical arrival or Lock Screen output. Imports demonstrate pasted-text review and apply using deterministic DEBUG parse fixtures, not OCR or AI accuracy. The client-import warning is intentional; fix broad addresses before relying on travel times. The reports guide shows zero reports, not sharing. Other cases, including real-device authentication, remain in the written articles.

`check:a11y` also checks article coverage, controls, captions, transcripts and reviewed-asset hashes. Before changing an export, review the complete video and update its captions, transcript, poster and catalogue hashes together. Browser-check playback, caption loading, transcript keyboard access, multiple-player behaviour, narrow layouts, themes and reduced motion. Earlier silent recordings in `public/media/help/` and their provenance remain historical assets; no current page loads them.

The shared App Store link lives in `src/lib/rosterease.ts`. Apple's unmodified black download badge is served locally; [badge provenance and display rules](docs/design/app-store-badge.md) document its source. TestFlight signup lives only on `/beta/`.

## Motion and themes

`src/styles/rosterease.css` owns all tokens and styling. System appearance is the default; Light/Dark/System choices in the footer persist locally. The pre-paint theme script prevents an appearance flash.

The interactive phones are separate from Apple’s artwork. The front, back and sides in `src/assets/rosterease/hero/` come from the [licensed MajdyModels iPhone](docs/design/three-motion.md) with the 1.2 Today captures on its displays. `hero-scene.ts` positions those surfaces in CSS 3D. This keeps the first screen readable without loading a WebGL runtime or model in the browser.

Tap a phone or drag it towards the other to bump them together. A fast, long flick also turns the selected phone once. Both settle back in place. With keyboard focus on a phone, use Enter to nudge it or Shift and an arrow key to turn it. Animation stops when the phones settle or leave the screen. Reduced motion, data saving and connections reporting 3G or slower keep the two stills.
