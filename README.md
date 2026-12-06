# Campus Table

A React Native competition prototype combining **Mess Backup**, **Hostel Batch** and **Campus Pickup**. Built with Expo SDK 57, TypeScript, NativeWind 4 and React Native Paper.

## Run

```sh
npm install
npm start
```

Press `w` for web, `a` for Android or `i` for iOS. Native previews need a matching Expo Go version or development build and an emulator/device. SDK 57 was selected for NativeWind 4 compatibility.

```sh
npm run web
npm run typecheck
npx expo export --platform web --output-dir web-dist
npm test
```

The tests serve `web-dist`, so export the web bundle first. `npm run android` and `npm run ios` launch native previews when the required tooling is available.

## Demo journey

1. Select your fictional hostel; find a mess alternative with search, budget and vegetarian filters.
2. Add meals, open **Your table**, and adjust quantities.
3. Join the demo group with **MAPLE24** (an invalid code demonstrates validation).
4. Choose North Gate or Library Gate, review your share and place the demo order.
5. Advance preparation, ready-for-pickup and collection with the simulation controls. Pickup code: **4826**.
6. Refresh to restore saved progress, or use **Reset demo**.

## Honest prototype boundaries

All campuses, restaurants, people, fees, menus and status updates are illustrative. No payment is collected, no food is ordered and no real group is contacted. Group invitations share only a demo code; there is no multi-user backend. ₹12 is an illustrative per-person delivery/handling fee, not a quote from Swiggy. There is no assumed group discount. Live Swiggy MCP integration is not connected. Food photographs are illustrative Unsplash images and are not exact representations of dishes. Photographs and fonts are bundled locally for a dependable demo.

## Design

The user-approved design direction was consulted with Stitch and assessed using Impeccable. See `PRODUCT.md`, `DESIGN.md` and `.stitch/metadata.json`. Material controls, safe areas, Android Back handling and responsive navigation support the native-first prototype. Web screenshots are browser evidence only, not native device verification.

## Project structure

```text
App.tsx                    # Expo entry, fonts and application providers
src/
  application/CampusTableApp.tsx    # Responsive shell and navigation
  screens/                 # Meals, table and pickup screens
  components/              # Shared views and demo dialogs
  hooks/useCampusTable.ts  # State, persistence and demo actions
  data/meals.ts            # Synthetic meals, pickup points and price helpers
  theme/                   # Paper theme, colours and shared styles
  types/                   # Shared TypeScript types and declarations
  utils/currency.ts        # Currency formatting
assets/                    # Bundled food photos and Expo icons
tests/                    # Browser journey tests
docs/
  deployment.md            # Hosting, releases and rollback
  verification.md          # Verification evidence and limitations
  submission/              # Video script and research checklist
```

Root-level Expo, TypeScript, Metro, Babel, NativeWind and Vercel config files stay at the root because their tools discover them there. `PRODUCT.md` and `DESIGN.md` remain the product/design context entry points.

## Documentation

- [Deployment](docs/deployment.md)
- [Verification](docs/verification.md)
- [Video script](docs/submission/video-script.txt)
- [Research checklist](docs/submission/research-checklist.txt)

Competition materials should be shared in accordance with the organiser's rules. This project is an independent student competition concept and does not claim official Swiggy affiliation.
