# Table & Thyme — Restaurant Table Reservation System

## Overview
A responsive restaurant reservation app built with HTML, CSS and vanilla JavaScript. Guests choose a date, a 30-minute time slot and party size, then select a suitable table from an interactive inline SVG floor map or accessible table list.

## Floor map design
The map is drawn as inline SVG and includes 12 tables with capacities of 2, 4, 6 and 8 seats, plus a bar, windows, entrance and decorative zones. Tables change state visually:
- Green/cream: available
- Coral: selected
- Grey: booked
- Faded: does not fit the chosen party size

## Booking rules
- Past dates are disabled.
- Slots run every 30 minutes from 12:00 through 22:00, with the final slot at 22:00.
- A table must have at least as many seats as the party size.
- A table already reserved for the exact date and time cannot be selected again.
- Reservations generate a unique booking reference.
- Reservations and waitlist entries persist through page refresh using localStorage.

## Waitlist logic
When no suitable table is available, the guest can join the waitlist. Staff can cancel a reservation from the staff dashboard. The app then checks the waitlist in first-in/first-out order for the same date/time and a party size that fits the freed table. The first matching entry is automatically promoted to the freed table and a visible notice/alert is shown.

## Staff view
Staff can select a date, search by guest name, phone, reference or table, and cancel reservations with confirmation.

## Accessibility
- SVG tables are keyboard focusable.
- Enter and Space select available tables.
- Every SVG table has an accessible label.
- A text-based table list is provided as an alternative to the visual map.
- Inputs and dialogs use native labels and controls.

## How to run
1. Keep `index.html`, `style.css`, `app.js` and `seed-reservations.json` in the same folder.
2. Open `index.html` in a modern browser.
3. The first load automatically creates seed reservations in localStorage.
4. To reset demo data, open browser DevTools → Application/Storage → Local Storage and delete `tableThymeReservationsV1` and `tableThymeWaitlistV1`, then refresh.

## Seed data
`seed-reservations.json` contains the same 15 demonstration reservations used by the app's initial seed logic.
