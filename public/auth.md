# Kira Kira auth.md

For AI agents acting for a person. Kira Kira is a personal finance app that runs on the person's phone. It has no sign-in and no Kira account, so there is no agent registration here: no OAuth server, no API keys and no tokens. Its one API is the signup below, and it needs no credentials. Every page on https://www.jomkiraduit.app is public.

## Registration

The one signup is a person joining the Android closed test on Google Play. It is the form at https://www.jomkiraduit.app/#join, and an agent can send the same request.

Method: email. Send the person's own Google account email, the one they use on Google Play, and only with their consent. The site saves the address and emails it the steps to join.

```http
POST /api/waitlist HTTP/1.1
Host: www.jomkiraduit.app
Content-Type: application/json

{"email": "person@example.com"}
```

| Status | Body | Next |
|---|---|---|
| 200 | `{"ok": true, "emailed": true}` | Tell the person to follow the steps in the email |
| 200 | `{"ok": true, "emailed": false}` | Saved, but no email went out. Send the person to https://www.jomkiraduit.app/#join, where the form shows the steps after they submit it |
| 400 | `{"error": "Enter a valid email address."}` | Fix the address |
| 502 | `{"error": "We couldn't sign you up just now. Try again in a minute."}` | Retry once after a minute |
| 503 | `{"error": "Signups aren't open yet. Check back soon."}` | Stop, signups are closed |

## Credentials

None are issued and none are accepted. The signup returns no token. The person gets into the test with their own Google account: they join the testers Google Group, opt in on Google Play, then install Kira Kira. An agent never holds a Kira credential.

## More

- What Kira does: https://www.jomkiraduit.app/llms.txt
- The same API, machine-readable: https://www.jomkiraduit.app/openapi.json
- Privacy policy: https://www.jomkiraduit.app/privacy
