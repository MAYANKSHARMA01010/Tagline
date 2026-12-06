# Campus Table deployment

## Architecture

Campus Table is an Expo React Native app exported as a static web application. The prepared Vercel configuration can serve HTML, JavaScript, local fonts and food images over HTTPS. AsyncStorage persists demo state in each visitor's browser. There is no API server, shared database, production authentication or AI model.

Render, Neon and Hugging Face are not required for the current prototype. Adding them would not turn the simulated ordering flow into a live service. A real service needs a separate backend and authorised Swiggy integrations.

## Actual deployment status (6 December 2026)

The code is pushed to GitHub. No successful cloud deployment or public app URL has been verified. Vercel's import screen is blocked at its authenticator/passkey identity verification step. The private deployment copy is requested but not confirmed created. Do not treat the planned account/repository below as a live deployment.

Local preview: http://localhost:8085 (only while the local server runs).
Source repository: https://github.com/MAYANKSHARMA01010/Tagline

| Service | Actual use |
| --- | --- |
| GitHub | Source code and documentation pushed |
| Vercel | Configured locally, import attempted, verification pending |
| Render | Not used, no backend deployed |
| Neon / Firebase / Supabase | Not used, no cloud database |
| Hugging Face | Not used, no model or Space deployed |
| AsyncStorage | Browser-local demo progress, not a shared database |
| Swiggy MCP / payment gateway | Not connected, flows are simulated |
| Android / iOS distribution | No APK, TestFlight or store release |

## Repositories and account

Original source: https://github.com/MAYANKSHARMA01010/Tagline
Vercel account: fortschritthealthcareltd (existing Hobby account).
The signed-in Vercel GitHub integration uses the fortschritthealthcareltd namespace. Its import flow prepares a private deployment copy named campus-table. Original-source pushes do not automatically sync a separate cloned repository. Update the connected copy or reconnect Vercel to the original repository before relying on continuous deployment.

## Build configuration

- Node: 22.x
- Install: npm ci
- Build: npm run build
- Output: web-dist
- Framework preset: Other
- Runtime secrets: none
- Configuration: vercel.json

`npm run build` runs `expo export --platform web --output-dir web-dist`. The export serves the current single-page app with its bundled assets. The app uses internal state for its three screens, so it does not need additional path rewrites.

## Access and privacy

A private source repository does not make the deployed website private. Check Deployment Protection in Vercel before sharing a competition preview. No-index response headers discourage search indexing but do not provide access control. Use the account's available protection settings without upgrading a paid plan automatically.

## Release procedure

1. Run npm ci, npm run typecheck, npm run build and npm test.
2. Commit source and deployment configuration to the connected repository.
3. Wait for the Vercel deployment to report Ready.
4. Open the deployed URL on a phone-width and desktop browser.
5. Test adding meals, joining MAPLE24, pickup selection, confirmation and collection.
6. Check the video link and deck separately. Hosting does not create a video or collect campus research.

## Updating and rollback

Push updates to the repository actually connected in the Vercel project's Git settings. Inspect build logs for failures. To roll back, select a previously successful deployment in Vercel and use the platform's rollback/promote control. Do not change data or credentials belonging to unrelated projects.

## Prototype boundaries

Payments, restaurant ordering, delivery status, pickup codes and participants are simulated. Joining a code does not connect separate visitors. The demonstration includes no claimed price saving. Browser-local state can be reset through Reset demo. No API credentials should be included in Expo public variables or committed files.

## Submission still needed

Complete actual campus research and team information, finalise the five-slide case, record the walkthrough, and submit an accessible video link. An Android APK/iOS store release is a separate native build/distribution task and is not required to host this browser prototype.

## Official references

- Expo web publishing: https://docs.expo.dev/guides/publishing-websites/
- Vercel configuration: https://vercel.com/docs/project-configuration/vercel-json
