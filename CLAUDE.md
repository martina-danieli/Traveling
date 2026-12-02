# Wandr — Project Context

You are helping build **Wandr**, an iOS app (App Store target) for sharing *tentative* travel plans with friends. The owner (Martina) has no coding background and is working solo, so:

- Explain decisions briefly in plain language, and avoid jargon where possible.
- Prefer boring, well-documented tools over clever ones.
- Build screen by screen, and make sure each step runs before moving on.
- Tell her exactly what to type or click when something needs doing outside the code (Apple Developer account, TestFlight, etc.).

## Product

**Target users:** international students and expats, whose friends are scattered around the world and travel often.

**Problem:** It's hard to pick a vacation because you never know where friends are planning to go. Plans are fuzzy ("maybe Japan in July"), so the app is built around *uncertainty*, not firm bookings.

**Core idea:** Share trips with a date range and a certainty level. Friends see who might be where, and when.

## Recommended Stack

- **React Native + Expo** (iOS first; use Expo Go for fast testing, EAS Build for App Store builds)
- **Supabase** for auth, Postgres database and realtime
- TypeScript
- React Navigation (bottom tabs + stack)

## Screens (4 tabs)

1. **Feed**: Social feed of friends' *future* trip posts only (no past trips).
2. **Calendar**: Monthly view with three tabs: All trips, Overlapping, By destination.
3. **Post**: "Share a trip" form.
4. **Profile**: Own profile, plus friend profiles reachable by tapping any friend's avatar or name anywhere in the app.

A floating "+" button on the Feed also opens Post.

### Feed
- Trip card: friend avatar + name, "shared a trip plan", certainty badge, destination, date range pill, optional note.
- Reaction button: **"I might be there too!"** (toggles to **"I might join!"**) with an "N interested" count.
- Tapping avatar or name opens that friend's profile.

### Post a Trip form
- Destination (city and country, e.g. "Tokyo, Japan")
- Flexible date range (from and to)
- Certainty: **Just thinking about it** / **Pretty likely** / **Basically confirmed**
- Optional note
- "Share trip plan" button; validates that destination is filled in

### Profile (own)
- Avatar initials, name, location, role (e.g. International student)
- Stats: trips planned, friends, countries
- Upcoming plans (each with certainty tag), places visited (flag chips)

### Friend profile
Same layout as own profile, plus:
- Follow / Following toggle
- **Travel calendar** at the bottom: one mini month-calendar for every month the friend has a trip, with their trip days shaded
- The user's own trips also show as a ring on these mini calendars

## Calendar Rules (important, these were refined repeatedly)

**Day cells are circles.** Each day can show up to three visual layers:

1. **Friend fill:** if any friend has a trip on that day, the circle gets a single **neutral, muted fill** (`rgba(120,113,160,0.18)`). Do NOT use per-friend pie slices or multi-color fills; they were rejected as unreadable.
2. **Friend count badge:** if friends are present, show a small number under the day number: `1`, `2`, ... up to `9`, then `9+`.
3. **My ring:** the user's own trips appear **only** as a 3px outer ring on the circle (never a fill), colored by certainty:
   - Basically confirmed: dark green `#1A5C38`
   - Pretty likely: burnt orange `#CC5500`
   - Just thinking about it: dark red `#8b0000`
   - If two of the user's trips cover the same day, use the most certain one.

A purple ring marks "today."

**Legend** shows: friend fill ("Friends here") plus the three ring colors (Confirmed / Likely / Maybe).

### Tab: All trips
Shows every friend's trips for the month, with the user's ring layered on top. List below the calendar:
- "Your trips"
- "Friends' trips"

### Tab: Overlapping
- Friend trips are shown **only when the friend is going to the same country** as one of the user's trips that month (country-level match, not date overlap).
- Calendar uses the same fill + count + ring rendering.
- List: "Your trips", then "Friends in same country". There is **no country tag**; show the certainty tag instead.

### Tab: By destination
- Search bar above the calendar with autocomplete for any **country or city** (each suggestion labeled Country or City). The chosen location shows as a dismissible pill.
- **Country search** (e.g. Japan): show every friend trip in any city of that country.
- **City search** (e.g. Kyoto): show only that city on the calendar. Below the list add **"Friends close by in {country}"**: friends in the same country but a different city, with a "Nearby" badge.
- List order: friends going to the searched place, then nearby friends (city searches only), then **"Your trips"** at the bottom, separated by dividers.
- With no search active: list all friend trips this month and prompt "Search a city or country above."

### Certainty tags (all lists, every tab)
Every friend trip row shows its certainty tag (never a country tag):
- Basically confirmed: bg `#E1F5EE`, text `#0F6E56`
- Pretty likely: bg `#EEEDFE`, text `#534AB7`
- Just thinking about it: bg `#F1EFE8`, text `#5F5E5A`

Own-trip rows in lists also show their certainty tag and a left color bar matching the ring color.

## Design System

- **Primary:** purple `#534AB7` (buttons, active tab, FAB, today ring); light purple `#EEEDFE` with border `#AFA9EC` for chips and active states
- **Bottom nav:** Feed, Calendar, Post, Profile (active = purple)
- **Each friend has a unique signature color** used for their avatar tint and trip-row color bar (Mia teal `#1D9E75`, James purple `#534AB7`, Aisha coral `#D85A30`, Tom amber `#BA7517`, Sara pink `#D4537E`). Do NOT use these for calendar fills (the fill is neutral).
- **Reserved:** the three ring colors above belong only to the user's own trips; never use them for friends.
- Cards: rounded 16px, 0.5px border. Pills and chips: fully rounded. Light and dark mode both supported.
- Avatars are initials in tinted circles.

## Data Model (suggested starting point)

- `profiles`: id, name, initials, location, role, avatar_color
- `friendships`: user_id, friend_id (follow relationship)
- `trips`: id, user_id, city, country, start_date, end_date, certainty (`confirmed` | `likely` | `tentative`), note, created_at
- `reactions`: trip_id, user_id ("I might be there too!")
- Visited countries can be derived from past trips or stored as a list on the profile.

Row-level security: users can read trips only from people they are friends with, and edit only their own.

## Behavior Notes

- "Overlapping" matches on **country**, within the displayed month.
- Date ranges can span multiple months, so calendar queries should split trips across month boundaries (the prototype only used single-month trips).
- Dates: store as ISO dates in the database, display as "Jul 10–24".
- Calendar month navigation uses prev/next arrows; default to the current month.

## Build Order

1. Expo project setup, navigation shell with the 4 tabs, theme (colors, light/dark)
2. Supabase project, auth (sign in with Apple is required by App Store rules if other social logins are offered), database tables
3. Post a Trip form, saving to the database
4. Feed with reactions
5. Profile and friend profiles (follow toggle)
6. Calendar: shared day-cell component first, then the All tab, then Overlapping, then By destination with search
7. Friend mini calendars on friend profiles
8. Polish, then TestFlight, then App Store submission (privacy policy, screenshots and app description needed)

## Prototype Reference

The design was built as interactive HTML mockups in a Claude chat, with a mock data set (5 friends, trips across 2025). If the HTML is uploaded alongside this file, treat it as the visual source of truth for layout, spacing and behavior.

## Open Questions to Raise With Martina

- How do users add friends (phone contacts, username search, invite link)?
- Should trips be visible to all friends or selectable per trip?
- Notifications (e.g. "James is also thinking about Japan in July")?
- How should city and country autocomplete get its data (a places API vs. a static list)?
