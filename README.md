# Wandr

Share **tentative** travel plans with friends — "maybe Japan in July" — and see who might be where, and when.

**Live site:** https://martina-danieli.github.io/Traveling/

This is the web preview of the Wandr app. It's built with React Native + Expo, so the same code will become the iPhone app later. For now it runs on sample data (5 friends) and saves everything in your browser.

**To do next (needs you):** see [docs/NEXT_STEPS.md](docs/NEXT_STEPS.md) — turning on the website, creating the Supabase project, and a few product decisions.

## What's in it

| Tab | What it does |
| --- | --- |
| **Feed** | Friends' upcoming trip plans. Tap "I might be there too!" to show interest. The purple + button shares a new plan. |
| **Calendar** | Month view. Grey fill = friends travelling (number = how many). A colored ring = your own trip (green confirmed, orange likely, red maybe). Purple ring = today. Three tabs: *All trips*, *Overlapping* (friends going to the same country as you that month) and *By destination* (search any city or country). Tap a day to see who's there. |
| **Post** | Share a trip: destination, rough dates, how sure you are, optional note. |
| **Profile** | Your stats, plans and visited countries; friends and people to follow. Tap any avatar or name anywhere to open a friend's profile with their travel calendar. |

## Running it on your computer (optional)

You only need this if you want to try changes before they go live. Install [Node.js](https://nodejs.org) (the "LTS" button), then in a terminal inside this folder:

```bash
npm install
```

```bash
npm run web
```

Then open the link it prints. To try it on your iPhone, install the **Expo Go** app and run `npm start`, then scan the QR code.

## How the website gets updated

Every push to GitHub runs `.github/workflows/deploy.yml`, which checks the code, runs the tests, builds the site and publishes it to GitHub Pages. You can watch it under the repo's **Actions** tab.

## Project layout

- `app/` — the screens (one file per screen; `(tabs)` holds the four bottom tabs)
- `src/components/` — reusable pieces (calendar, trip cards, buttons…)
- `src/lib/calendar.ts` — the calendar rules (fill, count, rings, overlapping, by destination)
- `src/data/` — sample data, the list of places, and the data store
- `tests/` — checks for the calendar rules (`npm test`)
- `supabase/schema.sql` — database tables and security rules, ready for when Supabase is set up
- `CLAUDE.md` — product spec and design rules
