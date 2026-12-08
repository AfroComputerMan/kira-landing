export type Faq = { id: string; question: string; answer: string; policyLink?: boolean };

export const FAQ: Faq[] = [
  {
    id: 'upload',
    question: 'Does my statement get uploaded anywhere?',
    answer: 'No. Kira reads your PDF on your phone and the file stays there. Nothing is uploaded to read it or sort it.',
    policyLink: true,
  },
  {
    id: 'open-source',
    question: 'Is Kira open source?',
    answer: "No. Kira's code, name and mascot are all rights reserved. You can still check the privacy part yourself: switch on airplane mode, drop in a statement and watch it work.",
  },
  {
    id: 'offline',
    question: 'How does it work offline?',
    answer: 'Everything Kira needs is inside the app: the models that read your PDF, the list of businesses and their logos, your rules and your numbers.',
  },
  {
    id: 'on-device-ai',
    question: 'What does the on-device AI do?',
    answer: "It reads. It scans your PDF and turns each page into rows with a date, a description and an amount. It's a set of small models that each do one job, not a large language model, so it runs on an ordinary phone. Your rules and totals after that are plain code, so the same statement always gives the same result.",
  },
  {
    id: 'subscriptions',
    question: 'How does Kira spot subscriptions?',
    answer: 'It knows common ones like Netflix and Spotify. For other charges, it looks for the same amount from the same business showing up month after month, then asks you before it tracks anything.',
  },
  {
    id: 'backup-export',
    question: 'Can I back up or export my data?',
    answer: "Yes. You can back up to an encrypted file with a passphrase only you know, or to your own Nextcloud, and export your statements to CSV or Excel. If you lose the passphrase, the backup can't be opened.",
  },
  {
    id: 'community-data',
    question: 'Where does the community business data come from?',
    answer: 'From people who choose to share. When you sort a business, you can offer it to everyone. Only the shop text you edited, the category you picked and an optional note go, never amounts, dates or accounts, and you see exactly what will be sent before you send it. New names reach everyone in a later update of the app.',
    policyLink: true,
  },
  {
    id: 'what-leaves',
    question: 'What leaves my phone?',
    answer: "Nothing, unless you send it or turn it on. The things you can choose to send are shop names and categories you share, a report when Kira misreads something, and anonymous usage counts that stay off until you turn them on. A report about a statement Kira couldn't read only includes the file if you tick the box. Android's own phone backup is outside Kira's control.",
    policyLink: true,
  },
  {
    id: 'banks',
    question: 'Which banks can Kira read?',
    answer: "Maybank, HSBC Malaysia, OCBC Malaysia, TNG eWallet, Wise and GrabMerchant, as PDF statements, and Wise and GrabMerchant also as CSV exports. If your bank isn't on the list, you can tell Kira which bank it is and share its layout so it can be added.",
  },
  {
    id: 'pdf-password',
    question: 'What if my PDF has a password?',
    answer: 'Kira asks for the password. It uses it once on your phone to open that file, then clears it.',
  },
  {
    id: 'platforms',
    question: 'Is Kira on Android and iPhone?',
    answer: "Kira is on Android first, as a closed test on Google Play. Add your Google account email below and I'll send you the steps. iPhone isn't available yet.",
  },
  {
    id: 'cost',
    question: 'What will it cost?',
    answer: 'Pricing will be shared later.',
  },
];
