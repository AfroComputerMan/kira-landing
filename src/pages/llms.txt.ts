import type { APIRoute } from 'astro';
import { FAQ } from '../lib/faq';

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const lines = [
    '# Kira Kira',
    '',
    "> Kira Kira is a personal finance app, focused on you. It works offline with no internet required, and all compute happens on your phone, including the AI that reads your PDF bank statements. It is on Android first, as a closed test on Google Play.",
    '',
    '## What Kira does',
    '',
    '- Reads your PDF statement on your phone with small on-device models and turns each page into rows with a date, a description and an amount. Nothing is uploaded.',
    '- Finds the business on each row (more than 900 are built in), sorts every row into a category, and tracks subscriptions after asking you.',
    '- Lets you steer it with rules: say how you want things filed and Kira applies it to every row, new and old.',
    '- Answers "Can I afford this?" and "What can I spend today?" from your income, commitments and budget.',
    '- Supports Maybank, HSBC Malaysia, OCBC Malaysia, TNG eWallet, Wise and GrabMerchant statements.',
    '',
    '## Privacy promises',
    '',
    '- Your statements stay on your phone, along with your rows and rules.',
    '- Kira never asks for your bank passwords and never reads your SMS messages.',
    "- Kira doesn't sell your data.",
    "- Kira doesn't send your statement to a language model.",
    '- No financial data leaves your phone unless you send it or turn it on. Android\'s own phone backup is the one exception.',
    '',
    '## Availability',
    '',
    '- Android closed test on Google Play. iPhone is not available yet.',
    '- Pricing will be shared later.',
    '',
    '## FAQ',
    '',
    ...FAQ.flatMap(({ question, answer }) => [`### ${question}`, '', answer, '']),
    '## Pages',
    '',
    `- [Kira Kira](${url('/')}): The landing page`,
    `- [Join the Android closed test](${url('/#join')}): Add your Google account email to get the steps`,
    `- [Privacy policy](${url('/privacy')}): What Kira does and does not do with your data`,
    `- [Notices](${url('/notices')}): Third-party material bundled in the app, and the licences it comes with`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
