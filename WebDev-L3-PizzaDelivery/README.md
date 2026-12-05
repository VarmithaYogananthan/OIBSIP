# PizzaCraft · OIBSIP Level 3

A React and Express pizza-ordering demo with MongoDB, customer verification,
password reset, a pizza builder, Razorpay **test mode**, and an admin inventory dashboard.

## Run locally

1. Use Node.js 24 and a MongoDB replica set. Payment confirmation uses transactions.
2. Run `npm ci` and copy `.env.example` to `.env`. Set a random JWT secret of at
   least 32 characters, the MongoDB URI, and a local admin email and password of
   at least 12 characters. A fresh database seeds the ingredient catalog and
   the configured admin on first start.
3. Set `SMTP_HOST`, `SMTP_PORT`, and `MAIL_FROM`. For a local mail catcher such as
   Mailpit, leave both SMTP credentials blank. For an SMTP provider use its
   configured username and password. Keep credentials outside Git.
4. Run `npm run server` and `npm run dev` in separate terminals. Open
   `http://localhost:5173` and set `APP_URL` to that address so verification and
   reset links open the right page. The dev proxy expects Express on port 3001.
5. Alternatively, run `npm run build` and `npm run server`; Express serves the
   built site and API together. Set `APP_URL=http://127.0.0.1:3001` for this setup.

Select **Customer** and **Create an account**, then open the verification
message in your mail catcher and verify the email. Sign in to choose a house
favourite, customise the crust, sauce, cheese and toppings, and review the
itemised order before opening test checkout. Confirmed orders show the current
delivery stage.

Select **Kitchen admin** on the sign-in card to manage the inventory and order
queue. The dashboard shows ingredient counts, highlights low stock, and lets
staff advance confirmed orders one stage at a time. Low-stock email checks run
every five minutes by default and alert once per low-stock state.

## Verification

- `npm test`: catalog pricing and validation tests.
- `npm run build`: production frontend build.
- `npm run test:integration`: after building, run against an **isolated local**
  MongoDB replica set (default port 27017 and replica set `rs0`). Override
  the URL with `MONGO_SMOKE_URI` when needed. The check creates and removes a
  separate temporary database and uses an in-process SMTP catcher. It exercises
  registration, verification, password reset, admin stock updates, and stock alerts.
  The GitHub workflow starts its own MongoDB instance for this check.

Real test-mode payment is separate: configure a Razorpay test key ID and its
test secret and use Razorpay's sandbox checkout. The automated suite verifies
the message shown when credentials are missing; it does not make a real
gateway request. No live-mode payments are supported.

The app is a coursework demo, not a production storefront. Inventory is decremented
on payment confirmation; reservation, payment reconciliation, and automatic refund
handling are not implemented.
