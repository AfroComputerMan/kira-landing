import type { MdastPluginDefinition } from 'satteri';

const PLACEHOLDERS = [
  'developer name',
  'privacy email',
  'Usage Stats retention period',
  'R2 bucket location',
  'Worker request log retention',
  'Update bucket request logs',
];

const PAGES: Record<string, string | null> = {
  'notices.md': '/notices',
  'privacy.md': '/privacy',
  'terms.md': null,
  'security.md': null,
  'privacy.ms.md': '/ms/privacy',
};

const COMMENT = /^<!--[\s\S]*-->\s*$/;
const PLACEHOLDER = new RegExp(`\\[(${PLACEHOLDERS.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\]`, 'g');

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const isComment = (n: { type: string; value?: string } | undefined) => n?.type === 'html' && COMMENT.test(n.value ?? '');

export const legalMarkdown = {
  name: 'kira-legal-markdown',
  html(node, ctx) {
    if (isComment(node)) ctx.removeNode(node);
  },
  link(node, ctx) {
    const url = node.url;
    if (!Object.hasOwn(PAGES, url)) return;
    const page = PAGES[url];
    if (page) ctx.setProperty(node, 'url', page);
    else ctx.replaceNode(node, node.children as never);
  },
  text(node, ctx) {
    const parent = ctx.parent(node);
    const index = ctx.indexOf(node) ?? 0;
    const next = parent.children[index + 1];
    const afterNext = parent.children[index + 2];
    let value = node.value;
    if (isComment(next) && /\s$/.test(value) && (!afterNext || (afterNext.type === 'text' && /^[\s.,;:)]/.test(afterNext.value)))) {
      value = value.replace(/\s+$/, '');
    }
    const parts: unknown[] = [];
    let last = 0;
    for (const m of value.matchAll(PLACEHOLDER)) {
      if (m.index > last) parts.push({ type: 'text', value: value.slice(last, m.index) });
      parts.push({ type: 'html', value: `<mark class="todo">[${escapeHtml(m[1])}]</mark>` });
      last = m.index + m[0].length;
    }
    if (!parts.length && value === node.value) return;
    if (last < value.length) parts.push({ type: 'text', value: value.slice(last) });
    ctx.replaceNode(node, parts as never);
  },
} satisfies MdastPluginDefinition;
