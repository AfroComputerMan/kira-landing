import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import TurndownService from 'turndown';
import { tables } from 'turndown-plugin-gfm';

const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' })
  .remove(['script', 'style', 'noscript', 'template', 'svg', 'nav', 'form', 'input', 'select', 'textarea'])
  .addRule('unseen', {
    filter: (node) => node.hasAttribute('hidden') || node.getAttribute('aria-hidden') === 'true' || (node.nodeName === 'IMG' && !node.getAttribute('alt')),
    replacement: () => '',
  })
  .use(tables);

export const htmlToMarkdown = (html: string) => {
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/)?.[1] ?? html;
  return `${turndown.turndown(body.replace(/(<\/(?:a|button|label|span)>)(?=<)/g, '$1 '))}\n`;
};

export const agentMarkdown = (): AstroIntegration => ({
  name: 'kira-agent-markdown',
  hooks: {
    'astro:build:done': ({ dir }) => {
      for (const page of globSync('**/index.html', { cwd: fileURLToPath(dir) }).map((file) => new URL(file, dir))) {
        writeFileSync(new URL('index.md', page), htmlToMarkdown(readFileSync(page, 'utf8')));
      }
    },
  },
});
