# Abū Bakr Aid Foundation

Static site for the Foundation. The original GitHub repository had no remote refs, commits or implementation at the time of review. This first version carries forward the existing green and gold identity, the open hands and family emblem, the macron in Abū, the three values and the Foundation’s own films.

## Local review

Use Node.js 22 or newer and npm. The build uses only Node standard modules. Playwright and axe-core are development dependencies.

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
- This build has no payment processor, submission endpoint, analytics or third-party embeds. Enquiry buttons open the visitor’s own email client.

## Deployment

1. Confirm the final HTTPS origin, hosting provider, public inbox, media permissions, identity and legal copy with the Foundation. Review the provider’s logging and retention terms. Recheck account ownership before adding any channel.
2. Run `npm ci` and `npm test` on a clean checkout. Set **SITE_URL** to the approved HTTPS origin only, without a path. Run `npm run build` with that variable present. This enables indexing and creates absolute canonical URLs, sharing metadata, structured data and sitemap.xml. A build without SITE_URL intentionally sets noindex and disallows crawling. Neither directive protects private content.
3. Publish **only dist/** at the root of the approved static host. Use directory index.html files, native 404 handling via 404.html, HTTPS, correct MIME types, byte ranges for MP4s and compression for text files. Set a short revalidation period for assets since their filenames are stable. Do not use a single-page fallback.
4. Verify the canonical origin, sitemap, robots, redirect to HTTPS, a nonexistent URL, direct story links, media seeking and mail links on the deployed host. Recheck performance with real network throttling. Retain the previous deployment for rollback.

There is no automatic publishing workflow in this repository.
