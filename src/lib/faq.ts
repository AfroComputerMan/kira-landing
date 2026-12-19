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
    question: 'Is Kira Kira open source?',
    answer: "Kira Kira is closed source for now. I want to keep making changes quickly while I work out what people need. I may open the code later for transparency, once I can commit to reviewing contributions and maintaining a public project over the long term.",
  },
  {
    id: 'ai-stance',
    question: 'What’s Kira Kira’s stance on AI?',
    answer: "Kira reads and sorts statements on your device. We don’t use cloud AI agents or send your financial data to Anthropic, OpenAI or any other provider for processing. Any future assistant built into Kira will run locally too. We never sell your data. If you choose to send a support report, Noah and the agents working under his account can read what you submit.",
    policyLink: true,
  },
  {
    id: 'ai-export',
    question: 'Can I use my own AI tools with Kira Kira?',
    answer: "You can already export reconciled statements to CSV or Excel and choose what to share. An optional Model Context Protocol (MCP) server for Claude Code or a model you host yourself is something we may explore later. If you connect a cloud tool, it may send data to its provider.",
    policyLink: true,
  },
  {
    id: 'offline',
    question: 'How does it work offline?',
    answer: 'Everything Kira needs is inside the app: the models that read your PDF, the list of businesses and their logos, your rules and your numbers.',
  },
  {
    id: 'on-device-ai',
    question: 'What does the on-device machine learning do?',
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

export const FAQ_MS: Faq[] = [
  {
    id: 'upload',
    question: 'Adakah penyata saya dimuat naik ke mana-mana?',
    answer: 'Tidak. Kira membaca PDF anda pada telefon anda dan fail itu kekal di situ. Tiada apa-apa yang dimuat naik untuk membaca atau menyusunnya.',
    policyLink: true,
  },
  {
    id: 'open-source',
    question: 'Adakah Kira Kira aplikasi sumber terbuka?',
    answer: 'Buat masa ini, kod sumber Kira Kira masih tertutup. Saya mahu membuat perubahan dengan cepat sambil memahami keperluan pengguna. Demi ketelusan, saya mungkin membuka kod sumber apabila saya mampu menyemak sumbangan dan menyelenggara projek awam untuk jangka panjang.',
  },
  {
    id: 'ai-stance',
    question: 'Apakah pendirian Kira Kira tentang AI?',
    answer: 'Kira membaca dan menyusun penyata pada peranti anda. Kami tidak menggunakan ejen AI awan atau menghantar data kewangan anda kepada Anthropic, OpenAI atau penyedia lain untuk diproses. Sebarang pembantu AI yang kami bina dalam Kira akan berjalan pada peranti anda. Kami tidak pernah menjual data anda. Jika anda memilih untuk menghantar laporan sokongan, Noah dan ejen yang menggunakan akaunnya boleh membaca apa yang anda hantar.',
    policyLink: true,
  },
  {
    id: 'ai-export',
    question: 'Bolehkah saya menggunakan alat AI sendiri dengan Kira Kira?',
    answer: 'Anda sudah boleh mengeksport penyata yang telah disemak ke CSV atau Excel dan memilih data untuk dikongsi. Dalam jangka panjang, kami mungkin menawarkan pelayan Model Context Protocol (MCP) sebagai pilihan untuk Claude Code atau model yang anda hos sendiri. Jika anda menggunakan alat awan, alat itu mungkin menghantar data kepada penyedianya.',
    policyLink: true,
  },
  {
    id: 'offline',
    question: 'Bagaimanakah ia berfungsi di luar talian?',
    answer: 'Segala yang diperlukan oleh Kira ada di dalam aplikasi: model yang membaca PDF anda, senarai perniagaan dan logonya, peraturan anda dan angka anda.',
  },
  {
    id: 'on-device-ai',
    question: 'Apakah yang dilakukan oleh pembelajaran mesin pada peranti?',
    answer: 'Ia membaca. Ia mengimbas PDF anda dan menukar setiap halaman menjadi baris dengan tarikh, keterangan dan jumlah. Ia ialah satu set model kecil yang masing-masing melakukan satu tugas, bukan model bahasa besar, jadi ia berjalan pada telefon biasa. Peraturan dan jumlah anda selepas itu hanyalah kod biasa, jadi penyata yang sama sentiasa memberikan hasil yang sama.',
  },
  {
    id: 'subscriptions',
    question: 'Bagaimanakah Kira mengesan langganan?',
    answer: 'Ia mengenali langganan yang biasa seperti Netflix dan Spotify. Bagi caj lain, ia mencari jumlah yang sama daripada perniagaan yang sama yang muncul bulan demi bulan, kemudian bertanya kepada anda sebelum menjejaki apa-apa.',
  },
  {
    id: 'backup-export',
    question: 'Bolehkah saya membuat sandaran atau mengeksport data saya?',
    answer: 'Boleh. Anda boleh membuat sandaran ke fail yang disulitkan dengan frasa laluan yang hanya anda ketahui, atau ke Nextcloud anda sendiri, dan mengeksport penyata anda ke CSV atau Excel. Jika anda kehilangan frasa laluan itu, sandaran tidak dapat dibuka.',
  },
  {
    id: 'community-data',
    question: 'Dari manakah datangnya data perniagaan komuniti?',
    answer: 'Daripada orang yang memilih untuk berkongsi. Apabila anda menyusun sesebuah perniagaan, anda boleh menawarkan maklumat itu kepada semua orang. Hanya teks kedai yang anda edit, kategori yang anda pilih dan nota tambahan (pilihan) yang dihantar; jumlah, tarikh atau akaun tidak pernah dihantar, dan anda melihat dengan tepat apa yang akan dihantar sebelum anda menghantarnya. Nama baharu sampai kepada semua orang dalam kemas kini aplikasi yang akan datang.',
    policyLink: true,
  },
  {
    id: 'what-leaves',
    question: 'Apakah yang keluar dari telefon saya?',
    answer: 'Tiada apa-apa, melainkan anda menghantarnya atau menghidupkannya. Perkara yang boleh anda pilih untuk dihantar ialah nama kedai dan kategori yang anda kongsi, laporan apabila Kira tersalah baca sesuatu, dan kiraan penggunaan tanpa nama yang kekal dimatikan sehingga anda menghidupkannya. Laporan tentang penyata yang tidak dapat dibaca oleh Kira hanya menyertakan fail itu jika anda menanda kotaknya. Sandaran telefon Android sendiri berada di luar kawalan Kira.',
    policyLink: true,
  },
  {
    id: 'banks',
    question: 'Bank manakah yang dapat dibaca oleh Kira?',
    answer: 'Maybank, HSBC Malaysia, OCBC Malaysia, TNG eWallet, Wise dan GrabMerchant, sebagai penyata PDF, dan Wise serta GrabMerchant juga sebagai eksport CSV. Jika bank anda tiada dalam senarai, anda boleh memberitahu Kira nama bank tersebut dan berkongsi susun atur penyatanya supaya ia boleh ditambah.',
  },
  {
    id: 'pdf-password',
    question: 'Bagaimana jika PDF saya mempunyai kata laluan?',
    answer: 'Kira meminta kata laluan itu. Ia menggunakannya sekali pada telefon anda untuk membuka fail itu, kemudian memadamkannya.',
  },
  {
    id: 'platforms',
    question: 'Adakah Kira tersedia pada Android dan iPhone?',
    answer: 'Kira tersedia pada Android dahulu, sebagai ujian tertutup di Google Play. Masukkan e-mel akaun Google anda di bawah dan saya akan menghantar langkah-langkahnya. Versi iPhone belum tersedia.',
  },
  {
    id: 'cost',
    question: 'Berapakah harganya?',
    answer: 'Harga akan dikongsi kemudian.',
  },
];
