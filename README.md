# Afterclass.

A campus event and club hub for MIT Academy of Engineering, Pune. Built by [Team BlitzHack](https://blitzhack.in) for **Beauty & The Bug · BEAUTY_02**.

[Watch the walkthrough with sound](screenshots/Afterclass.mp4) · [Desktop ticket demo](screenshots/Afterclass-desktop.mp4) · [Mobile application demo](screenshots/Afterclass-mobile.mp4)

![Afterclass on desktop, with the featured Soundcheck concert and six illustrated event posters](screenshots/desktop.png)

## Try the experience

Choose **Demo** in the navbar (the play icon on mobile) to watch three videos or browse 16 screenshots. Media loads when you open the viewer.

1. **Discover an event.** Search by event, club, venue or recruitment domain. Filter by category, or choose **Interested** to save something for later. Open a poster to see its illustration travel into the details while the lettering stays in place.
2. **Register for Build with AI.** Enter a name and email, then confirm. The Afterclass ticket machine feeds out a personalised pass and stamps it **REGISTERED** in green. **Download pass** saves a PNG with the artwork, attendee, event details, reference, barcode and ink impression.
3. **Apply to Drone Club.** Find the club under **Recruitment** or **Tech**, then select a year and preferred domain. The machine issues a document stamped **APPLICATION RECEIVED** in blue, with an application reference and orientation details.
4. **Open My Events.** Revisit a pass or application without replaying the printer. Choose **Keep** to retain it, or confirm cancellation or withdrawal to see the paper cut into strips. An existing **Interested** bookmark stays saved.

Registration and cancellation take effect before the animation plays. Tap or click to skip the sequence without changing the result.

[View the printed pass](screenshots/pass.png) · [Open the sample PNG](screenshots/stamped-pass.png) · [View the application receipt](screenshots/confirmation.png)

## Tech stack

Versions match the [npm lockfile](package-lock.json).

| Layer | Technology | How Afterclass uses it |
| --- | --- | --- |
| Interface | React 19.3.1, React DOM 19.3.1, TypeScript 7.1.2 in strict mode | [App state and native dialogs](src/main.tsx), [discovery](src/Discovery.tsx), [registration forms](src/RegistrationForm.tsx) and [saved passes](src/EventViews.tsx) |
| Layout and artwork | CSS Grid, Flexbox, custom properties and inline SVG | [Responsive layouts and themes](src/style.css), [original event illustrations](src/Art.tsx) and [ticket machinery](src/Issuance.tsx) |
| Motion | Web Animations API and CSS keyframes | [Poster transitions](src/flight.ts) measure the source and destination on screen. [Printing, stamping and shredding](src/issuance.css) use clipped paper layers and timed transforms. |
| Audio | Web Audio API and a locally hosted MP3 | [Synthesised interaction sounds](src/sound.ts) and an [original Soundcheck loop](public/soundcheck.mp3) share volume and mute controls. |
| Local data and export | Web Storage, Web Crypto and Canvas 2D | [Event dates, bookings and random references](src/events.ts) stay in the browser. [PNG export](src/download.ts) renders the artwork, fonts and stamp locally. |
| Typography and icons | Fontsource and Lucide React 1.94.0 | Locally bundled Bricolage Grotesque, DM Sans and Anton, with Lucide controls |
| Development and testing | Vite 8.4.4, Playwright 1.66.1 and Prettier 3.10.3 | Development server, static production build, [browser regression tests](tests) and formatting |

## Run locally

Use Node.js 24 and npm. The browser tests also require Google Chrome installed locally.

```sh
git clone https://github.com/1nv1sibl3/Beauty-And-The-Bug.git
cd Beauty-And-The-Bug
npm ci
npm run dev
```

Open the local URL Vite prints in the terminal.

| Command | Purpose |
| --- | --- |
| `npm run build` | Type-check the app and tests, then build the static site in `dist/`. |
| `npm run preview` | Serve the production build locally after running the build command. |
| `npm test` | Build and run the Playwright suite in Chrome. Local captures go to `.preview/`. |

The 47 tests cover the demo viewer, desktop and emulated mobile layouts, search and filters, keyboard navigation, form validation, saved state, downloads, poster transitions, [ticket issuance and cancellation](tests/issuance.spec.ts), reduced motion and sound preferences. To host the app on a static server, publish the contents of `dist/`.

## Sound, motion and controls

- Hover over the **Soundcheck** card or open its details to hear the music. It fades out when you leave the card or close the details. Some browsers require a click or tap before audio can play.
- **Settings** includes appearance, music and effects, a volume slider and a sound preview. The default volume is 24%. Appearance and motion follow the system by default.
- Choose **Reduced** to skip the introduction, poster flights, printing and shredding. The final stamp remains on the receipt.
- Press `/` to search. Press `Escape` to clear a search or dismiss a dialog. Zoomed dialogs support scrolling without a visible scrollbar in standard colour modes.

## Demo data and privacy

Events, seats and counts are illustrative. Dates are generated locally and refresh after the event day passes. Saved registrations and applications belong to a specific event date.

This frontend-only demo stores interests, attendee names, pass and application references, study years, domains and preferences in the current browser. Email stays in memory until reload. Clearing site data removes local records. Nothing is submitted to clubs or organisers, and the sample barcodes have no admission or verification function.

## More screenshots

[Mobile](screenshots/mobile.png) · [Laptop](screenshots/laptop.png) · [Event details](screenshots/details.png) · [Registration](screenshots/registration.png) · [Recruitment](screenshots/recruitment.png) · [Application form](screenshots/application.png) · [Domain picker](screenshots/domains.png) · [My Events](screenshots/saved.png) · [No results](screenshots/empty.png) · [Dark mode](screenshots/dark.png) · [Desktop settings](screenshots/settings.png) · [Mobile settings](screenshots/settings-mobile.png)
