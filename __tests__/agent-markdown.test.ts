import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { htmlToMarkdown } from '../src/lib/agent-markdown.ts';

test('a page becomes the markdown a reader sees: hidden and decorative parts dropped, words kept apart, tables kept', () => {
  const html = `<!doctype html><html><head><title>Head title</title></head><body>
    <h1><span>Kira Kira is your personal</span><span>finance app</span></h1>
    <span class="eyebrow"><b aria-hidden="true">1</b>Who you paid</span>
    <img src="/deco.webp" alt=""><img src="/app.webp" alt="Kira home screen">
    <div hidden><p>You're in.</p></div>
    <form><label>Email</label><input><button>Send</button></form>
    <p><a href="/">Home</a><a href="/privacy">Privacy</a></p>
    <table><thead><tr><th>Question</th><th>Answer</th></tr></thead><tbody><tr><td>Why</td><td>To help</td></tr></tbody></table>
    <script>track()</script>
  </body></html>`;
  assert.equal(
    htmlToMarkdown(html),
    [
      '# Kira Kira is your personal finance app',
      '',
      'Who you paid ![Kira home screen](/app.webp)',
      '',
      '[Home](/) [Privacy](/privacy)',
      '',
      '| Question | Answer |',
      '| --- | --- |',
      '| Why | To help |',
      '',
    ].join('\n'),
  );
});

test('pages asked for as markdown are rewritten to their index.md; files and the API are left alone', () => {
  const route = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).routes.find((r: { has?: unknown }) => r.has);
  const rewrite = (path: string) => {
    const match = path.match(new RegExp(route.src));
    return match && route.dest.replace('$1', match[1]);
  };
  assert.deepEqual(
    ['/', '/ms', '/ms/', '/ms/privacy', '/llms.txt', '/og.png', '/_astro/orbit.js', '/api/waitlist'].map(rewrite),
    ['/index.md', '/ms/index.md', '/ms/index.md', '/ms/privacy/index.md', null, null, null, null],
  );
  assert.match('text/markdown, text/html;q=0.9, */*;q=0.8', new RegExp(route.has[0].value));
  assert.doesNotMatch('text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', new RegExp(route.has[0].value));
});
