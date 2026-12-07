# Innflow — hotel operations platform

Innflow is a property management system (PMS) for independent hotels. It puts the front desk, reservations, housekeeping, maintenance, rates, channels, billing and reporting in one place, so owners stop juggling spreadsheets, WhatsApp groups and OTA extranets.

![Today dashboard](docs/screenshots/dashboard.png)

## Problems it solves

| Problem hotel owners face | What Innflow does |
| --- | --- |
| Double bookings and unclear availability | A front-desk tape chart covers every room and night. Availability per room type counts unassigned bookings too, and overbooking is flagged. |
| Guests arrive to rooms that aren't ready | The housekeeping board is ordered by who arrives next, with VIPs first. Auto-assign spreads dirty rooms across staff by floor. |
| Revenue leakage at check-out | Check-out warns when a folio has a balance. Unpaid folios of departed guests appear in Billing with aging. |
| Prices that never change with demand | Rate suggestions come from your own occupancy and skip sold-out nights. Apply them all in one click and stop-sell any night. |
| OTA commission eating margin | Commission per channel is shown when booking, in reports, and per channel over 90 days. |
| No idea what needs attention | The Today page and the bell list the issues that cost money or reviews, each linked to the fix. |
| Repairs forgotten, rooms silently blocked | Maintenance tickets can take a room out of order. Resolving the ticket sends it to housekeeping. |
| Every staff member sees everything | Role-based access for owner, manager, front desk, housekeeping and maintenance, plus an audit trail of who did what. |
| Returning guests not recognised | Guest CRM with stay history, lifetime spend, VIP flag, preferences and notes. |

## Modules

- **Today**: KPIs (occupancy, ADR, RevPAR, MTD revenue, open balances), alerts, arrivals, departures and in-house lists with one-click check-in and check-out, room readiness, and an occupancy chart (actual vs on the books).
- **Front desk**: tape chart with per-type availability, an unassigned-bookings tray, and click-to-book on empty nights.
- **Reservations**: views (upcoming, today, in house, unassigned, past, cancelled), search, channel filter, CSV export.
- **Reservation drawer**: room assignment limited to rooms free for the whole stay, check-in/out, cancel, no-show, folio, charges and payments.
- **Guests**: CRM, segments, preferences, notes, history.
- **Rooms**: floor map by occupancy and housekeeping status, room details, and room-type performance.
- **Housekeeping**: priority board, assignment, clean/inspect workflow, progress per housekeeper.
- **Maintenance**: tickets with priority, assignee, status, and out-of-order handling.
- **Rates & channels**: 14-day rate calendar, inline editing, stop-sell, suggestions, channel connection and commission.
- **Billing**: open folios, receivables aging, payments by method, export.
- **Reports**: 30/60/90-day occupancy, ADR, RevPAR, revenue, length of stay, lead time, cancellation rate, direct share, revenue by channel and room type.
- **Staff & access**: team, roles, permission matrix, audit trail.
- **Settings**: property details, currency (USD, EUR, GBP, NGN, KES, ZAR), tax rate, check-in/out times, smart pricing.

## Screenshots

### Front desk
Every room for every night. Bars start and end mid-cell because guests arrive in the afternoon and leave in the morning. The row under each room type shows how many rooms are left.

![Front desk tape chart](docs/screenshots/front-desk.png)

### Reservation and folio
Room assignment, check-in and check-out, charges, payments and the running balance.

![Reservation drawer with folio](docs/screenshots/reservation.png)

### New booking
Availability, tax and the booking site's commission update as you type.

![New booking form](docs/screenshots/new-booking.png)

### Housekeeping
Dirty rooms with guests arriving today come first. Each card shows the guest's preferences and any open repair.

![Housekeeping board](docs/screenshots/housekeeping.png)

### Rates & channels
A 14-day rate calendar with suggested prices, stop-sell per night, and commission per channel.

![Rate calendar](docs/screenshots/rates.png)

### Reports
Occupancy, ADR, RevPAR and room revenue against the previous period, with revenue by channel and room type.

![Reports](docs/screenshots/reports.png)

### Guests
Stay history, lifetime spend, VIPs and preferences.

![Guest list](docs/screenshots/guests.png)

### Staff & access
Roles, the permission matrix, and an audit trail of who did what.

![Staff and access](docs/screenshots/staff.png)

### Billing (dark mode)
Open folios, unpaid balances by age, and payments by method.

![Billing in dark mode](docs/screenshots/billing-dark.png)

### Sign-in and mobile

<p>
  <img src="docs/screenshots/login.png" alt="Sign-in page with demo accounts" width="640" />
  &nbsp;
  <img src="docs/screenshots/mobile.png" alt="Today dashboard on a phone" width="240" />
</p>

## Running it

```bash
npm install
npm run dev
```

Open http://localhost:3000 and sign in with one of the demo accounts. Owner, Front Desk and Housekeeping each see a different product. The "View as" menu in the top bar switches roles without signing out.

The demo property, The Marlowe Hotel (48 rooms, 5 room types), is generated on first load around today's date. All changes are saved to `localStorage`. On later days, saved data is shifted forward so the demo stays current. Use **Settings → Reset demo** to start over.

## Architecture

- Next.js 14 App Router, TypeScript, Tailwind CSS, Recharts, React Hook Form + Zod, Framer Motion.
- `types/hotel.ts`: domain model (rooms, room types, reservations, folios, guests, tickets, staff, channels, settings).
- `lib/hotel.ts`: business rules (occupancy, ADR/RevPAR, availability, free rooms, folio maths, pricing suggestions, alerts, CSV).
- `lib/seed.ts`: deterministic demo data generator and the date rebase.
- `lib/permissions.ts`: role-to-module access map, enforced in the shell and the navigation.
- `context/HotelContext.tsx`: reducer-based store with persistence and the activity log. Every mutation goes through a named action, so swapping `localStorage` for an API means changing only this file.
- `context/UIContext.tsx`: global reservation drawer and new-booking modal, reachable from any page.

## Next steps toward production

- Replace the local store with an API and database (e.g. Postgres) and real authentication.
- Channel manager integration with OTA APIs, payment gateway (e.g. Paystack, Stripe), and invoice PDFs.
- Multi-property support and night audit.
