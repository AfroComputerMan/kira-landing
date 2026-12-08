# Kira Kira landing page

The public site for [Kira Kira](https://github.com/OriginalByteMe/kira) at <https://www.jomkiraduit.app>, and the way Android testers join its Google Play closed test.
Astro, static pages, one Vercel function (`/api/waitlist`). Designs live in `AI Designs/Kira Landing.fig` on Nextcloud (OpenPencil).

| Route | What |
|---|---|
| `/` | The Orbit landing page: `src/pages/index.astro` composes `src/components/orbit/*`; motion in `src/scripts/orbit.js`, scenes in `src/scripts/scenes/` |
| `/privacy`, `/notices` | The app's policies, copied verbatim from `kira_app/assets/policies/{privacy,notices}.md` into `src/legal/`. Unfilled placeholders (`[developer name]`, `[privacy email]`, ...) render as orange TODO markers. `/privacy` ends with a separate "This website" section (`src/components/WebsiteDataNotice.astro`) |
| `/attic/storybook` | The Storybook concept, kept for later. `noindex`, linked from nowhere |
| `/robots.txt` | `public/robots.txt`: everything crawlable except `/api/`. `/attic/` stays crawlable so bots can read its `noindex` |
| `/llms.txt` | A plain-text summary for AI assistants (llmstxt.org format); its FAQ comes from `src/lib/faq.ts`, in `src/pages/llms.txt.ts` |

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

PostHog, configured in `src/lib/analytics.ts` so it sets no cookies and uses no local or session storage (`persistence: 'memory'`, so every page load is a new anonymous visitor). No autocapture, no session recording, no surveys, no feature-flag requests, inputs and text masked, and nothing is initialised when the browser sends Do Not Track or Global Privacy Control. There is no cookie banner because there is nothing to consent to; keep it that way when adding events. The site shares the app's PostHog project: the app never sends `$pageview`, so Web analytics shows only the site.

| Event | Properties |
|---|---|
| `$pageview` | PostHog's own |
| `cta_clicked` | `placement`: `nav`, `hero`, `footer` (any element with `data-cta`) |
| `calculator_used` | none: once per page load, on the first change; the amounts are never sent |
| `section_reached` | `section`: `problem`, `phone`, `sorting`, `intelligence`, `afford`, `today`, `privacy`, `faq`, `join` |
| `faq_opened` | `question`: the id in `src/lib/faq.ts` |
| `waitlist_submitted` | none |
