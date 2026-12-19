# Afterclass.

A single-page campus event and club hub for MIT Academy of Engineering, Pune. Built for **Beauty & The Bug · BEAUTY_02**.

![Afterclass campus event discovery screen](screenshots/desktop.png)

Explore one featured concert and six campus events. Search by event, club or venue, filter by interest, and open any poster for full details. Press `/` to search and `Escape` to dismiss a dialog or clear a search.

Mark an event as **Interested** to save it. **Register** creates a downloadable PNG pass. Open **My Events** to revisit a pass or cancel a registration.

All events, seats and counts are samples. Dates are generated locally and saved for each event until its day has passed. Saved events and theme preferences live in this browser. No account, backend, calendar integration or real registration is involved.

[Phone layout](screenshots/mobile.png) · [Event details](screenshots/details.png) · [Registration pass](screenshots/pass.png)

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

## Verify

- `npm run build` type-checks the React and TypeScript app and builds static files in `dist/`.
- `npm run preview` serves a local production preview after building.
- `npm test` builds the app and runs Playwright against installed Google Chrome. The tests cover desktop and emulated phone layouts, search, filters, keyboard navigation, saved state, registration, downloads and cancellation. Captures are written to `.preview/`.

The artwork is drawn with SVG. Fonts are served locally through Fontsource. Interface icons are from Lucide.
