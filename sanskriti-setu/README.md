# Sanskriti-Setu — SIH26204

Explore Culture • Empower Communities. Working MVP built from the SIH 2026
pitch deck: role-based auth, Atithi AI trip planner, Heritage Lens,
Hotels & Culture Stay booking, Utsav, Craft & Museums, Hidden India,
Green Points and Kawach safety — one connected tourism journey.

This is a **working full-stack MVP**, not just a mockup: a real
Node.js/Express/MongoDB backend with JWT auth, bookings and a points
ledger, and a mobile-first frontend that talks to it over a real API.
Atithi uses local rule-based conversation and itinerary generation without
an AI key or external AI service, and worldwide place search uses live
OpenStreetMap Nominatim results.

## Project structure

```
sanskriti-setu/
├── backend/          Node.js + Express + MongoDB API
│   ├── models/       Mongoose schemas (User, Hotel, CultureStay, Utsav,
│   │                 Craft, HiddenIndia, Booking, GreenPointsLedger,
│   │                 OwnerReward,
│   │                 EmergencyContact/SosAlert, HeritageSite, AtithiChat)
│   ├── routes/       REST endpoints per feature
│   ├── middleware/   JWT auth guard, error handler
│   └── seed/         Sample data matching the pitch-deck mockup
└── frontend/         Mobile-first single-page app (plain HTML/CSS/JS,
                      no build step) — all 15 screens from the mockup
```

## Setup (needs Node.js 18+ and a MongoDB instance)

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # edit JWT_SECRET and MONGO_URI if needed
npm run seed                # loads sample hotels, homestays, events, etc.
# Or update catalogue cards only, without touching other collections:
npm run seed:catalogues
npm start                   # API on http://localhost:5000

# 2. Frontend (in a second terminal)
cd frontend
npx serve .                 # or: python3 -m http.server 5500
# open the printed URL in your browser / phone on the same wifi
```

No local MongoDB? Create a free cluster at MongoDB Atlas and paste its
connection string into `backend/.env` as `MONGO_URI`.

## Demo script (matches the pitch deck's "Prototype Journey")

1. **Role Selection → Sign Up** as a Tourist.
2. **Home** — tap through the feature grid.
3. **Atithi** — chat casually or request an instant destination-specific itinerary for up to 60 days. Replies use built-in local travel guides and do not require an AI key or an external AI service.
4. **Heritage Lens** — take or upload a photo to preview it, then type "Vittala Temple" for the curated demo lookup. Photos are not sent to or analyzed by the backend.
5. **Hotels / Culture Stay** — book a stay; booking an eco-friendly hotel
   (Evolve Back Resort, Windflower Resort) auto-credits **Green Points**.
6. **Green Points** — show the balance and the ledger entry just earned.
7. **Kawach** — use the emergency contact links to call; the demo SOS only records an in-app alert and does not contact emergency services.
8. **My Bookings / Profile** — view dashboard totals, edit contact details and preferences, and save places locally.
9. **Owner roles** — sign up as a Hotel Owner or Homestay Owner to publish and manage listings, view guest reservation requests, and see the separate host reward balance.
10. **Switch role** — open Profile → Choose your experience to switch between tourist, hotel owner, and homestay owner using the same login.

## What's real vs. simulated

| Feature | This MVP | Production plan (per architecture slide) |
|---|---|---|
| Auth, bookings, Green Points, Kawach | **Real** — MongoDB + JWT, role-guarded owner routes; SOS is only recorded and does not notify responders | Verified accounts, payment processing, and a real emergency integration |
| Owner workspaces | **Real MVP** — one shared login can switch roles; hotel and homestay listings use separate collections, owners see only their own reservation requests, and a separate ledger awards 100 demo points for the first listing | Owner verification, moderation, payments, and a full reward program |
| Hotels/Culture Stay/Utsav/Crafts/Hidden India catalogues | **Real** — seeded MongoDB data, searchable via API | Verified tourism-board data feeds |
| Worldwide place search | **Live** — user-triggered OpenStreetMap Nominatim lookup, with server cache and request throttling | A contracted global places/maps provider for production scale |
| Atithi trip companion | Instant rule-based chat and itineraries from a built-in guide; does not use a model or external AI API | Optional local LLM or verified tourism data for broader, current coverage |
| Heritage Lens | Camera/file picker previews a local photo; typed hints return curated monument data | Computer-vision model matching photos to a verified heritage database |
| Saved places | Stored in browser local storage for the signed-in profile on that device | Synchronized saved lists across devices |

Atithi's reply and itinerary generation run locally in the backend without
calling an external AI service. Its curated destination guide is finite;
unknown destinations receive an honest, flexible itinerary framework rather
than invented landmark claims. It does not provide live hours, weather,
transport status, or availability.

Role switching is a demo convenience, not proof of hotel or homestay
ownership. Owner reward points are prototype recognition only, are not cash,
and are separate from tourist Green Points. Booking requests do not confirm
real-world inventory or process payments.

Place search uses the public Nominatim service only after the user
submits a search (not as-you-type autocomplete), caches responses, and
limits requests to roughly one per second. It displays OpenStreetMap
attribution and sends only the place query, not account details. Review
the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/)
before deploying; use a hosted provider or your own service at higher
traffic.

World search finds places, not live accommodation availability. Actual
reservations and prices in this MVP are only available for the hotel and
culture-stay listings stored in its database. Booking forms require guest
contact information and confirmation, but do not charge payments.

## Tech stack

Matches the pitch deck: **Node.js + Express + MongoDB** backend,
mobile-first frontend, JWT auth, geospatial-ready schemas (`location`
fields on every listing are ready for `2dsphere` indexes when real map
search is added).
