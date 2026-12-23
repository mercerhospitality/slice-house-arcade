# Slice Rewards server

**Not live.** `REWARDS_LIVE` in `common.js` is off, so the arcade still runs the on-device beta.

`http-functions.js` runs on Wix and does what the player's phone does today: picks the prize, enforces one
play a day, keeps the points balance and hands out the promo code. It needs no npm packages.

## What it does

- **Daily spin or card:** one a day per email and per device, and 5 points.
- **First game of the day:** 5 points, once a day.
- **Trade-ins:** 50, 100, 150 or 200 points for 5, 10, 15 or 20% off.
- **Promo codes:** four a month, the same at every store, read from a Wix secret. If a month has no codes, no spins are used up.

## Going live

1. In each store's Square Dashboard, create the four codes under Customers > Marketing > Coupons.
2. In Wix, open Secrets Manager and add a secret named `SLICE_REWARDS`. **Never put real codes in this public repo.**

   ```json
   {"salt":"<long random text, never change it>",
    "codes":{"2027-01":{"p5":"...","p10":"...","p15":"...","p20":"..."}}}
   ```
3. In the Wix editor, replace `backend/http-functions.js` with this file and publish.
4. Open https://www.slice.house/_functions/sliceRewards. It should list prizes and show no codes.
5. Set `REWARDS_LIVE` to `true` in `common.js`, bump `VERSION` in `sw.js` and push.

A code won on the last day of a month is good for 14 days, so keep last month's codes active in Square until the 14th.

## Known limits

- The four codes are shared, so a guest can pass one on. Only Square's one-time codes would stop that.
- Emails are not verified. Whoever signs up first with an email holds it, on one device. Text or email sign-in should
  come before points are worth more.
- The server can't tell whether a game was really played, so points for playing are capped at once a day.

## Tests

`node rewards-server/test/run.mjs` runs the real server file against an in-memory stand-in for Wix.
