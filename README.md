# Abū Bakr Aid Foundation

Statically generated Foundation site with one optional Vercel Function. The original GitHub repository had no remote refs, commits or implementation at the time of review. This first version carries forward the existing green and gold identity, the open hands and family emblem, the macron in Abū, the three values and the Foundation’s own films.

## Local review

Use Node.js 22 or newer and npm. The build uses only Node standard modules. Playwright, axe-core and the embedded Postgres test database are development dependencies.

```sh
npm ci
npm run build
npm start
```

Open [the local server](http://127.0.0.1:3000/). Use the PORT environment variable to change the port. Rebuild after edits. The preview server accepts loopback connections only.

```sh
# Use this when a local Chromium executable is unavailable
npx playwright install chromium
npm test
```

The test suite prefers CHROMIUM, then /usr/bin/chromium, then the Playwright browser. Use a build with H.264 playback support. It tests core navigation, all routes, anchor destinations, film playback, contact copy, the gallery, reduced motion, phone and desktop layouts, no-script navigation, axe rules and a homepage transfer budget. It runs locally without contacting the social platforms or sending email. An automated scan cannot certify accessibility. Also review keyboard order, screen-reader announcements, zoom, video text equivalents and image contrast on target devices.

## Editing

- [Foundation records](SOURCES.md) identifies source material and open decisions. Check new statements against an approved record before release.
- [Content](src/content.js) holds the official links, inbox, programmes, stories, transcripts and photo descriptions. [Page templates](src/pages.js) hold the other copy. Keep HTML in these trusted files under editorial review.
- [Layout](src/layout.js) generates the shared header, footer, dialogs, metadata and structured data. [Build](src/build.js) writes one HTML document per route. Directory indexes support direct links and browser history.
- [Brand tokens](public/tokens.css) match the Drive kit. [Styles](public/style.css) and [progressive enhancements](public/site.js) are shared. Source fonts and the GLB model live in the kit. The site uses self-hosted web subsets with their licences and a lightweight render.
- Keep source media in the Foundation archive. Use small approved exports in public/assets. Preserve text alternatives and transcripts. The current MP4s are silent versions with their original on-screen words.
- [Engagement operations](docs/engagement.md) covers the newsletter, publication archive, aggregate counts and health checks. Preview builds keep sign-ups, counters and payments disabled. Enquiries are composed locally for the visitor’s email app.

## Deployment

The Foundation has selected Vercel with DNS managed through Spaceship. See the [launch plan and outstanding inputs](LAUNCH.md). Each production build requires the reviewed revision and the Foundation’s launch authorisation to match the deployment commit. Git automatic deployment is disabled in vercel.json. Local builds omit the payment link. Setting SITE_URL locally exercises canonical URLs, sharing metadata, sitemap.xml and robots.txt without publishing anything.

The web source and public payment disclosures live in [disclosures.js](src/disclosures.js). Only verified public operator details belong in [publication.js](src/publication.js). Never add secrets or payment credentials there.
