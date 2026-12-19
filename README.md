# Afterclass.

A single-page campus event and club hub for MIT Academy of Engineering, Pune. Built for **Beauty & The Bug · BEAUTY_02**.

![Afterclass campus event discovery screen](screenshots/desktop.png)

Browse the featured concert and six upcoming activities. Search by event, club or venue, filter by interest, and open any poster for full details. Press `/` to search and `Escape` to dismiss a dialog or clear a search.

Mark an event as **Interested** to save it. Choose **Register**, enter a name and email, then confirm to get a personalised PNG pass.

Find the Drone Club under **Recruitment** or **Tech**, or search by domain. Pick a year and a domain to apply. Applications get a reference and orientation details. Use **My Events** to reopen a pass, review an application, cancel or withdraw.

All events, seats and counts are samples. Dates are generated locally and saved for each event until its day has passed. This browser saves interests, pass IDs and attendee names, application references, years, domains, appearance, sound, volume and motion preferences. Email stays in memory until reload. No account, backend, calendar integration or real registration is involved. Nothing is sent to clubs or organisers. Downloaded passes are illustrative, and their barcodes have no admission or verification function.

## Motion and sound

Open an event to see its illustration travel from the poster to the details. Each of the seven posters has its own movement and sound. Register for a concert to see your pass print. The confirmation effect plays once. Returning to My Events opens the saved pass immediately.

Open **Settings** for appearance, sound, volume, a preview and motion. Appearance and motion follow the system by default. Audio uses locally synthesised Web Audio cues at 24% volume and only starts after interaction. No microphone or recording permission is needed. Choose **Reduced** to skip the introduction, poster transitions and print effects. Native keyboard and browser zoom controls remain available.

[Watch the walkthrough with sound](screenshots/Afterclass.mp4) · [Desktop settings](screenshots/settings.png) · [Mobile settings](screenshots/settings-mobile.png)

[Phone layout](screenshots/mobile.png) · [Event details](screenshots/details.png) · [Registration](screenshots/registration.png) · [Personalised pass](screenshots/pass.png) · [Recruitment](screenshots/recruitment.png) · [Application form](screenshots/application.png) · [Domain picker](screenshots/domains.png) · [Confirmation](screenshots/confirmation.png) · [My Events](screenshots/saved.png) · [No results](screenshots/empty.png) · [Dark mode](screenshots/dark.png)

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

## Verify

- `npm run build` type-checks the React and TypeScript app and builds static files in `dist/`.
- `npm run preview` serves a local production preview after building.
- `npm test` builds the app and runs Playwright against installed Google Chrome. The tests cover desktop and emulated phone layouts, search, rapid filters, keyboard navigation, saved state, previous passes, registration, downloads, recruitment, withdrawals, motion, continuous backdrop dismissal, interrupted transitions, sound preferences and forced colours. Captures are written to `.preview/`.

The artwork is drawn with SVG. Fonts are served locally through Fontsource. Interface icons are from Lucide.
