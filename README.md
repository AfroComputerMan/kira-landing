# Kira Kira landing page

The public site for [Kira Kira](https://github.com/OriginalByteMe/kira) at <https://www.jomkiraduit.app>, and the way Android testers join its Google Play closed test.
Astro, static pages, one Vercel function (`/api/waitlist`). Designs live in `AI Designs/Kira Landing.fig` on Nextcloud (OpenPencil).

| Route | What |
|---|---|
| `/` | The Orbit landing page: `src/pages/index.astro` renders `src/components/orbit/Home.astro`, which composes `src/components/orbit/*`; copy in `src/lib/home-copy.ts`, interactions in `src/scripts/orbit.js`, the calculator's river in `src/scripts/river.ts`. The land between sections is the app's own scenery: `Valley.astro` draws a scene from `src/lib/scenes.ts` and `src/assets/valley/`, and `src/scripts/valley.js` moves its layers and plays the animals (`Animal.astro`) with the app film's library, `src/scripts/fauna.js` |
| `/ms` | The Bahasa Melayu landing page: `src/pages/ms/index.astro` renders the same `Home.astro` with `lang="ms"` |
| `/privacy`, `/notices` | The app's policies, copied verbatim from `kira_app/assets/policies/{privacy,notices}.md` into `src/legal/`. Unfilled placeholders (`[developer name]`, `[privacy email]`, ...) render as orange TODO markers. `/privacy` ends with a separate "This website" section (`src/components/WebsiteDataNotice.astro`) |
| `/ms/privacy` | The Bahasa Melayu privacy policy, copied from `kira_app/assets/policies/privacy.ms.md` into `src/legal/privacy.ms.md` with the same placeholders filled, plus the BM "Laman web ini" section |
| `/attic/storybook` | The Storybook concept, kept for later. `noindex`, linked from nowhere |
| `/robots.txt` | `public/robots.txt`: everything crawlable except `/api/`. `/attic/` stays crawlable so bots can read its `noindex`. Its `Content-Signal` line ([contentsignals.org](https://contentsignals.org/)) allows search and AI answers but not AI training |
| `/llms.txt` | A plain-text summary for AI assistants (llmstxt.org format); its FAQ comes from `src/lib/faq.ts`, in `src/pages/llms.txt.ts`. Its API section is the human docs the API catalog points at. `/` links to it and to the API catalog with `Link` headers (RFC 8288), set in `vercel.json` |
| `/auth.md` | `public/auth.md`: tells AI agents there is no agent sign-in or credential (no OAuth server, so no `/.well-known/oauth-*` documents), and documents the closed-test signup at `/api/waitlist` as the one registration |
| `/sitemap.xml` | `src/pages/sitemap.xml.ts`, built with the site: every `.astro` page under `src/pages/` that isn't `noindex`, as URLs on `site` from `astro.config.mjs`, so it follows pages as they're added or removed. `public/robots.txt` points crawlers at it |
| `/.well-known/api-catalog` | RFC 9727 API catalog, `src/pages/.well-known/api-catalog.ts`: a linkset listing `/api/waitlist` with its OpenAPI description and docs. Server-rendered, the one route besides `/api/waitlist`, because a static file can't carry the `application/linkset+json` type and the `Link` header |
| `/openapi.json` | `src/pages/openapi.json.ts`: OpenAPI 3.1 description of `POST /api/waitlist`. Change it, the API section in `/llms.txt` and the table in `/auth.md` when the waitlist's request or responses change |
| Any page with `Accept: text/markdown` | The page as Markdown, for AI agents; browsers still get HTML. `src/lib/agent-markdown.ts` converts every built `index.html` into an `index.md` beside it, leaving out what a reader can't see (`hidden`, `aria-hidden`, images without alt text, scripts, nav and forms). The first route in `vercel.json` adds `Vary: Accept` to pages; the second rewrites a page to its `index.md` when the `Accept` header asks for Markdown. `vercel build` merges these ahead of Vercel's file lookup, which is why they are `routes` rather than `rewrites` |

## Languages

English lives at the existing paths and Bahasa Melayu under `/ms` (`/` ↔ `/ms`, `/privacy` ↔ `/ms/privacy`); section ids are the same in both, so `/#faq` maps to `/ms#faq`. URLs have no trailing slash (`trailingSlash: 'never'`; Vercel 308s `/ms/` to `/ms`), and each page's `<head>` carries its canonical URL and `hreflang` links to its counterpart. Each page with a counterpart has an EN/BM switcher (`src/components/LangSwitch.astro`). An English page with a BM counterpart redirects to it once, from a script in `<head>` (`src/layouts/Base.astro`), only when the visitor arrived from outside the site (empty or cross-origin referrer) and the first of Malay or English in `navigator.languages` is Malay (`prefersMalay` in `src/lib/i18n.ts`). The switcher is a same-origin navigation, so choosing English on a BM page never bounces back, and BM pages never redirect. The language switcher stores no preference. The app itself is English only, but the hero's phone is translated so its sample figures read in either language; the sample bank statement stays English. `/notices` is English only and has no switcher.

```bash
nvm use            # Node from .nvmrc
npm install
npm test           # signup rules, calculator, analytics config
npm run dev        # needs the env vars below
```

Pushes to `main` deploy to Vercel through `.github/workflows/deploy.yml`, because Vercel's GitHub integration can't deploy a
private organization repo on the Hobby plan. It needs a Vercel token in the repo secret `VERCEL_TOKEN`.
After changing env vars on Vercel, run the workflow by hand (Actions → Deploy → Run workflow).

The domain was bought on Cloudflare, so Cloudflare runs its DNS. `jomkiraduit.app` redirects to `www.jomkiraduit.app`, the
primary domain in Vercel and `site` in `astro.config.mjs`; change both together.

## Env vars

| Name | What |
|---|---|
| `TESTERS_GROUP` | The Google Group on the closed test: `kira-kira-testers@googlegroups.com` |
| `RESEND_API_KEY` | Resend key with full access (a sending-only key can't save contacts). Unset: the form answers "Signups aren't open yet" (503) |
| `RESEND_FROM` | Sender on a domain verified in Resend, e.g. `Kira Kira <hello@example.com>`. Unset: signups are saved but not emailed |
| `PUBLIC_POSTHOG_KEY` | PostHog project API key, shared with the app (`vars.POSTHOG_TOKEN` in the kira repo); analytics is off when unset |
| `PUBLIC_POSTHOG_HOST` | `https://us.i.posthog.com` (default, the app's region) |

## How a tester gets in

Play's API only accepts Google Groups as closed-test testers, and a `googlegroups.com` group has no API for adding
members, so the site never adds anyone itself. The form saves the email as a Resend contact and emails three steps:
join the group with the Google account used on Play, opt in at the Play testing link, install. The page shows the
same steps after submitting. The opt-in link only works once a closed test release is published.

One-time setup in Google:

1. Create the group at groups.google.com: "Who can join" set to anyone on the web.
2. Play Console → Kira Kira (`com.afrocomputerman.kira_app`) → Test and release → Testing → Closed testing → Manage track → Testers → Google Groups → add the group address → Save.

## Analytics

PostHog loads only after consent. The footer reopens cookie settings. The `kira_analytics` cookie remembers either choice for 180 days. Do Not Track or Global Privacy Control keeps analytics off. With consent, PostHog uses a first-party cookie and session storage for page views, click and pointer heatmaps and the events below. Form values, session replay, autocapture and surveys stay off. The site shares the app's PostHog project: the app never sends `$pageview`, so Web analytics shows only the site.

| Event | Properties |
|---|---|
| `$pageview` | PostHog's own |
| `cta_clicked` | `placement`: `nav`, `hero`, `footer` (any element with `data-cta`) |
| `calculator_used` | none: once per page load, on the first change; the amounts are never sent |
| `section_reached` | `section`: `privacy`, `problem`, `phone`, `sorting`, `intelligence`, `afford`, `today`, `roadmap`, `faq`, `join` |
| `faq_opened` | `question`: the id in `src/lib/faq.ts` |
| `waitlist_submitted` | none |

To exercise consent and inspect intercepted heatmap payloads in the UI suite, set `PUBLIC_POSTHOG_KEY=phc_test` for both `npm run build` and `npm run test:ui`. Run both without the key to check the disabled state.
