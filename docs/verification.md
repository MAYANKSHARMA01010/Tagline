# Verification

- TypeScript: passed (`npm run typecheck`).
- Expo dependency compatibility: passed (`npx expo install --check`).
- Web export: passed (`npx expo export --platform web --output-dir web-dist`).
- Android and iOS JavaScript/Hermes exports: passed. These are bundle checks, not installed application tests.
- Browser end-to-end: 2 tests passed. Covers budget filtering, empty results, adding meals, code validation, group joining, pickup selection, confirmation, simulated status progression, collection and persisted progress after refresh.
- Render review: Chromium at 390×844 and 1440×1000. Screenshots in ignored `artifacts/`. Reviewed mobile discovery, mobile pickup and desktop discovery.
- Impeccable detector returned no findings (`[]`).
- Native devices unavailable: no connected Android device/emulator and `xcrun simctl` unavailable. Native layout, OS gestures, Dynamic Type and hardware performance remain unverified.
- No Swiggy MCP credentials or live commerce connection configured. All participants, campus data, prices and orders are synthetic.

## Manual review and fixes — 6 December 2026

Tested the actual local production web export through the in-app browser, on desktop and a 390×844 phone viewport. This was a manual click-through, in addition to Playwright tests.

### Manual checks

- All-meal, under-₹100 and under-₹150 filters, vegetarian toggle and search combinations.
- Empty search/filter recovery and empty Pickup screen.
- Add, increment and decrement quantities, with the ₹12 fee applied once to the student's share (e.g. two ₹99 wraps total ₹210).
- Incorrect join-code error and successful case-insensitive MAPLE24 joining.
- Copy-code feedback, sample participants and separate friend totals. Native OS share-sheet completion was not tested and no real invitation was sent.
- Hostel selection, both gate choices and their instructions.
- Review modal, loading state, simulated order placement, all pickup stages and collection.
- Persistence after refresh and locking quantity/hostel edits after placing an order.
- Reset confirmation on desktop and phone, including preserving the hostel.

### Fixed defects

1. Empty-cart checkout bar incorrectly rendered with 0 meals. It now appears only when the cart has items.
2. Reset retained stale search, filters, join errors and pickup point. It now clears these, starts a new table deadline and retains only the selected hostel.
3. Countdown restarted on refresh. An absolute expiry timestamp now persists across refresh and recalculates elapsed time.
4. Checkout could remain open across table expiry. Confirmation now disables at expiry and the placement action rechecks the deadline, with a new-table recovery action.
5. Completed pickup still said Ready now and asked the user to advance the demo. Completion copy now says Collected and identifies the completed handoff.
6. The mess-backup action now clears the dietary filter along with search before applying its ₹150 budget.
7. Basic validation rejects malformed saved cart quantities, unsupported pickup/hostel selections and invalid order stages, rather than restoring invalid values unchecked.

### Regression results

Four Playwright tests pass: complete order journey, desktop search, empty-cart/full-reset recovery, and expiry surviving refresh with an already-open checkout. TypeScript and web export pass. The Impeccable detector returned no findings on changed UI files.

No browser runtime errors appeared during the manual review. React Native Web emitted its known native-animation-driver fallback warning. No connected Android device/emulator is present and iOS Simulator tooling is unavailable, so installed native behavior, OS gestures, Dynamic Type and native performance remain unverified. Native bundle exports are compilation checks only.

### Deployment audit

Vercel's actual import tab still requests identity verification. No cloud-live link is confirmed. GitHub holds the source. Render, Neon, Firebase, Supabase and Hugging Face are not connected to this project. The local preview is not a public cloud deployment. See deployment.md for the service inventory.
