import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { legalMarkdown } from './src/lib/legal-markdown.ts';

// Pages are static; only /api/waitlist runs as a Vercel function (it opts out of prerendering).
export default defineConfig({
  site: 'https://www.jomkiraduit.app',
  trailingSlash: 'never',
  adapter: vercel(),
  integrations: [sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/attic/') })],
  markdown: { processor: satteri({ mdastPlugins: [legalMarkdown] }) },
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
