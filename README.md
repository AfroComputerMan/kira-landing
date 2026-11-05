# Kira Kira landing page

The public site for [Kira Kira](https://github.com/OriginalByteMe/kira), and the way Android testers join its Google Play closed test.
Astro, static pages, one Vercel function (`/api/waitlist`). Designs live in `AI Designs/Kira Landing.fig` on Nextcloud (OpenPencil).

```bash
nvm use            # Node from .nvmrc
npm install
npm test           # signup rules
npm run dev        # needs the env vars below
```

Pushes to `main` deploy to Vercel through `.github/workflows/deploy.yml`, because Vercel's GitHub integration can't deploy a
private organization repo on the Hobby plan. It needs a Vercel token in the repo secret `VERCEL_TOKEN`.
After changing env vars on Vercel, run the workflow by hand (Actions → Deploy → Run workflow).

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
3. In PostHog, Settings → Project → Web analytics → turn on cookieless tracking (the site runs `cookieless_mode: 'always'`).
   The site shares the app's project: the app never sends `$pageview`, so Web analytics shows only the site.
