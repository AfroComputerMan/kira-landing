import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

// Pages are static; only /api/waitlist runs as a Vercel function (it opts out of prerendering).
export default defineConfig({
  adapter: vercel(),
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      RESEND_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      TESTERS_GROUP: envField.string({ context: 'server', access: 'public' }),
      PUBLIC_POSTHOG_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_POSTHOG_HOST: envField.string({ context: 'client', access: 'public', default: 'https://us.i.posthog.com' }),
    },
  },
});
