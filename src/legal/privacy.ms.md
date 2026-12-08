# Dasar privasi

Versi 1.3, 11 November 2026

## Siapa kami

"Kami" dan "Noah" bermaksud Noah Christophe Rijkaard, yang membuat Kira sebagai individu.

Kira ialah aplikasi yang membaca penyata bank dan resit kedai anda pada telefon atau komputer anda sendiri dan menyusun perbelanjaan anda. Dasar ini menerangkan apa yang Kira lakukan dengan data anda, apa yang boleh keluar dari peranti anda, siapa yang menerimanya, berapa lama mereka menyimpannya, dan cara mematikannya atau memohon agar ia dipadam.

Ia meliputi aplikasi Kira seperti keadaannya hari ini. Apabila Kira mendapat cara baharu untuk menghantar data, dasar ini berubah bersamanya (lihat Perubahan).

Perkataan berhuruf besar, seperti Statement, Transaction, Account, Backup, Export dan Usage Stats, ialah nama yang digunakan oleh skrin Kira. Kami kekalkannya dalam bahasa Inggeris seperti yang dipaparkan dalam aplikasi.

## Ringkasan

Kami membuat empat janji:

1. Kami tidak akan menjual data anda.
2. Kira tidak akan meminta kata laluan bank anda dan tidak akan membaca mesej SMS anda.
3. Kira tidak akan menghantar Statement kepada model bahasa. Laporan yang anda pilih untuk dihantar dibaca oleh Noah dan ejen yang bekerja di bawah akaunnya.
4. Tiada data kewangan yang keluar dari peranti anda melainkan anda menghantarnya atau menghidupkannya, kecuali apa yang disalin oleh sandaran Android sendiri atau penyegerakan fail desktop sendiri.
<!-- code: kira_app/android/app/src/main/AndroidManifest.xml (uses-permission) -->
<!-- code: docs/adr/0001-deterministic-extraction-over-vlm.md -->

## Apa yang kekal pada peranti anda

Kira membaca PDF, fail CSV dan foto anda pada peranti anda. Halaman yang diimbas dan foto Receipt dibaca dengan OCR yang berjalan pada peranti anda, bukan di awan.
<!-- code: docs/adr/0008-indra-is-the-ocr-engine.md -->
<!-- code: docs/adr/0009-receipt-photos.md -->

Kira menyimpan perkara ini pada peranti anda sehingga anda memadamnya:

- Statements, Transactions, Accounts, peraturan, Categories, Budgets anda dan perkara lain yang anda masukkan. Ia berada dalam pangkalan data pada peranti anda. Dalam pelayar, ia berada dalam storan pelayar itu.
- Preview setiap Statement: PDF-nya dan tempat Kira membaca setiap Transaction. Ia berada dalam folder aplikasi Kira pada peranti anda.
- Foto Receipt anda. Ia berada dalam folder aplikasi Kira pada peranti anda, dan dalam pelayar ia berada dalam storan pelayar itu. Foto Receipt kekal pada peranti anda. Ia keluar di dalam Backup yang anda buat atau, hanya apabila anda menanda kotaknya dalam Receipt Report, sebagai PNG tegak tanpa metadata fail itu, yang Kira simpan sehingga 90 hari dan yang boleh anda tarik balik (lihat Receipt Report).
- Export anda. Kira menulis setiap satu ke fail pada peranti anda. Pada komputer, itu ialah folder Documents anda, dan dalam pelayar ia ialah muat turun.
- Tetapan anda, termasuk sama ada Usage Stats dihidupkan.
<!-- code: kira_app/lib/db/database.dart (AppDatabase.open) -->
<!-- code: kira_app/lib/services/preview_cache_io.dart (previewDirectory) -->
<!-- code: kira_app/lib/services/preview_cache_web.dart (openPreviewCache) -->
<!-- code: kira_app/lib/services/receipt_photos_io.dart (receiptPhotoDirectory) -->
<!-- code: kira_app/lib/services/receipt_photos_web.dart (openReceiptPhotos) -->
<!-- code: kira_app/lib/export/export_saver_io.dart (saveExport) -->
<!-- code: kira_app/lib/export/export_saver_web.dart (saveExport) -->
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsKey) -->

Jika PDF Statement dikunci, Kira meminta kata laluan yang membuka fail itu. Kira menggunakannya pada peranti anda untuk satu percubaan itu sahaja dan kemudian memadamnya. Ia bukan log masuk bank, dan ia tidak dihantar ke mana-mana.
<!-- code: kira_app/lib/state/import_queue.dart (QueueEntry) -->
<!-- code: kira_app/lib/services/parse_trace.dart (ParseTrace) -->

### Bagaimana data anda dilindungi

Data anda kekal pada peranti anda, kecuali apa yang disalin oleh sandaran Android sendiri atau penyegerakan fail desktop sendiri, atau apa yang anda pilih untuk dihantar dalam laporan (lihat di bawah). Kunci pada telefon anda yang melindunginya.

Backup disulitkan dengan frasa laluan yang anda pilih. Kira tidak mempunyai cara untuk memulihkan frasa laluan yang terlupa, jadi Backup yang tidak dapat anda buka kekal tertutup.

Jika anda kehilangan telefon anda, data anda hanya selamat setakat kunci telefon itu.

Untuk melaporkan masalah keselamatan dalam Kira, lihat [Security policy](security.md) (dalam bahasa Inggeris sahaja).
<!-- code: kira_app/lib/backup/kira_file.dart (writeKiraFile) -->
<!-- code: kira_app/lib/ui/widgets/backup_settings.dart (passphrase sheet) -->

## Apa yang boleh keluar dari peranti anda

Setiap bahagian di bawah menyatakan apa yang dihantar, sebabnya, ke mana ia pergi, siapa yang melihatnya, berapa lama ia disimpan, cara mematikannya dan cara memohon pemadaman. Tiada apa-apa di sini dihantar melainkan anda memulakannya (mengetik Send, menghidupkan suis, menyambung akaun atau membuat Backup), kecuali semakan kemas kini, yang diterangkan secara berasingan. Mematikan Usage Stats juga menghantar kiraan yang masih menunggu dan satu permintaan lagi, yang diterangkan di bawah Usage Stats.

### Usage Stats

Usage Stats ialah kiraan tanpa nama tentang cara Kira digunakan. Ia dimatikan sehingga anda menghidupkannya. Kira bertanya sekali dalam langkah alu-aluan, dan anda boleh menukar jawapan anda dalam Settings › Share usage stats. Sesetengah binaan Kira tidak menawarkan Usage Stats langsung, dan binaan web tidak pernah menawarkannya. Binaan tanpa Usage Stats tidak menghantar apa-apa untuknya.
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsFor) -->
<!-- code: kira_app/lib/state/features.dart (Feature.usageStats) -->
<!-- code: kira_app/lib/state/app_store.dart (usageStatsOn) -->

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Skrin yang anda buka dan langkah alu-aluan yang anda lihat. Bagaimana setiap import berjalan: bank, sama ada OCR diperlukan, sama ada ia seimbang, berapa lama ia mengambil masa, sebab ia gagal, dan bilangan halaman dan baris sebagai julat, bukan nombor tepat. Apabila anda menetapkan atau mengosongkan Category dan pada skrin mana, membetulkan baris Statement, memilih bank yang tidak dikesan oleh Kira, membuka To Sort atau menerima cadangan. Apabila Kira dipasang, dikemas kini, dibuka, atau dihantar ke latar belakang. Ralat yang Kira tangkap, termasuk yang timbul di dalam pakej yang digunakannya: jenisnya dan di mana dalam kod, tidak pernah mesejnya. Bersama-sama ini dihantar sistem dan saiz skrin peranti anda, modelnya pada telefon, bahasa dan zon masanya, versi Kira, dan ID rawak. Pada Android, iOS dan macOS, pustaka PostHog juga menambah pembuat dan nama peranti, sama ada ia menggunakan Wi-Fi atau data mudah alih, dan nama pakej Kira. Pada Android ia juga menambah nama rangkaian mudah alih anda, sama ada ia menggunakan Bluetooth, dan ejen pengguna (user agent) peranti itu (teks yang digunakan sistemnya untuk menamakan dirinya kepada laman web). PostHog juga menentukan bandar, negeri dan negara anda daripada alamat internet anda. |
| Tidak pernah dihantar | Jumlah, tarikh, baki, keterangan, nama Merchant atau Category, nombor atau nama panggilan Account, nama bank yang anda taip, nama fail, mesej ralat, atau apa-apa yang anda taip. |
| Sebab | Untuk melihat bahagian Kira yang membantu dan di mana orang tersangkut. |
| Ke mana ia pergi | Awan AS PostHog, di Amerika Syarikat. |
| Siapa yang melihatnya | Noah, melalui PostHog. PostHog, syarikat itu, turut menyimpannya. |
| Berapa lama ia disimpan | 6 bulan. |
| Alamat internet anda | PostHog menentukan bandar, negeri dan negara anda daripada alamat internet anda, dan tidak menyimpan alamat itu. <!-- needs Noah: confirm the PostHog project discards the internet address and drops the postcode and coordinates, as the Usage Stats sheet and CONTEXT.md say --> |
| Cara mematikannya | Settings › Share usage stats. Mematikannya menghentikan kiraan baharu. Kiraan yang telah direkodkan tetapi belum dihantar masih pergi kepada PostHog, diikuti satu permintaan lagi dengan ID peranti yang disimpan oleh pustaka PostHog, satu ID rawak baharu, zon waktu anda dan butiran tentang aplikasi dan sistem (versi Kira, nama dan versi sistem dan, pada Android, nama pakej Kira, nombor binaan dan jenis peranti). ID peranti itu tidak dilupakan: kiraan yang dihantar sebelum ini kekal dipautkan kepadanya dan disimpan sehingga tempoh penyimpanan di atas tamat. |
| Cara memohon pemadaman | Matikan Usage Stats. Itu menghentikan kiraan baharu, tetapi kiraan yang sudah dihantar kekal dipautkan kepada ID peranti dan disimpan sehingga tempoh penyimpanan di atas tamat. |
<!-- code: kira_app/lib/services/usage_stats.dart (usageEventProperties) -->
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsHost) -->
<!-- code: kira_app/lib/services/usage_stats.dart (keepListed) -->
<!-- code: kira_app/lib/services/usage_stats.dart (PostHogUsageStats.disable) -->
<!-- code: kira_app/lib/ui/widgets/usage_stats_sheet.dart (usageRecordedLines) -->
<!-- code: CONTEXT.md (Usage Stats) -->

Menghidupkan Usage Stats ialah persetujuan anda untuk menghantar kiraan ini kepada PostHog di Amerika Syarikat (lihat Mengapa data boleh keluar dari Malaysia).

### Merchant Report

Merchant Report memberitahu kami bahawa Merchant bagi sesuatu Transaction adalah salah atau tiada. Anda membukanya daripada Transaction itu. Kira menunjukkan apa yang akan dihantar, dan anda boleh mengeditnya, sebelum apa-apa keluar dari peranti anda. Ia hanya dihantar apabila anda mengetik Send report.

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Teks counterparty (pihak satu lagi dalam Transaction) daripada Transaction itu, dengan sebarang rentetan enam digit atau lebih dibuang, yang boleh anda edit. Merchant yang dipadankan oleh Kira, jika ada, dan Category Transaction itu seperti sekarang, yang mungkin pilihan anda. Satu nota, jika anda menaipnya. Versi Merchant Directory dan versi Kira. Jumlah, tarikh dan memo tidak pernah dihantar. |
| Sebab | Supaya Merchant Directory boleh dibetulkan secara manual, dan pembetulan itu dihantar dalam keluaran Kira yang kemudian. |
| Ke mana ia pergi | Worker laporan Kira (program kecil yang berjalan di Cloudflare), yang memfailkannya sebagai isu pada repositori GitHub persendirian. |
| Siapa yang melihatnya | Noah dan ejen yang bekerja di bawah akaunnya, pada repositori persendirian itu. Cloudflare dan GitHub mengendalikannya untuk menghantarnya. |
| Berapa lama ia disimpan | Lihat Berapa lama isu GitHub disimpan. |
| Cara mematikannya | Tiada apa-apa dihantar melainkan anda mengetik Send report. |
| Cara memohon pemadaman | E-mel kami (lihat Contact) dengan kedai yang anda laporkan. Kami membalas dalam masa 21 hari. |
<!-- code: kira_app/lib/services/kira_service_impl.dart (reportMerchant) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (_fileIssue) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (kMerchantReportUrl) -->
<!-- code: kira_app/lib/ui/screens/transaction_detail_sheet.dart (_MerchantReportDialog) -->
<!-- code: workers/merchant-report/src/index.ts (issueBody) -->
<!-- code: workers/merchant-report/wrangler.jsonc (GITHUB_REPO) -->

### Bank Layout Report

Apabila anda menamakan bank bagi Statement yang tidak dapat Kira kenal pasti, Kira menawarkan sekali bagi Account itu untuk menghantar susun atur Statement tersebut, supaya Kira boleh diajar tentang bank itu. Kira membinanya pada peranti anda daripada tajuk dan label pada dua halaman pertama Statement itu. Kira menunjukkan kesemuanya kepada anda, di bawah "See what's shared", sebelum apa-apa dihantar. Ia hanya dihantar apabila anda menghantarnya. "Not now" menghalangnya ditawarkan semula dalam sesi itu.

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Susun atur itu: setiap perkataan di dalam baris Transaction digugurkan. Sesuatu perkataan kekal boleh dibaca hanya jika ia perkataan yang dicetak pada penyata, perkataan penghubung atau produk yang pendek seperti "of", "to", "RM" atau "savings", nama bulan di sebelah hari atau tahun, atau nama bank itu sendiri, secara penuh dan mengikut susunan (dan "Berhad" atau "Bhd" selepasnya). Setiap perkataan lain disamarkan kepada bentuknya, dan setiap digit menjadi 9. Setiap baris juga membawa halaman tempat ia berada dan kedudukannya pada halaman itu. Juga bank itu, atau nama yang anda taip bagi bank yang anda tambah, dan versi Kira. Nama anda, alamat anda, Transaction anda, nombor Account anda dan setiap digit tarikh atau jumlah tidak pernah dihantar. |
| Sebab | Supaya Kira boleh diajar tentang bank itu. |
| Ke mana ia pergi | Worker laporan yang sama di Cloudflare, difailkan sebagai isu pada repositori GitHub persendirian. |
| Siapa yang melihatnya | Noah dan ejen yang bekerja di bawah akaunnya, pada repositori persendirian itu. Cloudflare dan GitHub mengendalikannya untuk menghantarnya. |
| Berapa lama ia disimpan | Lihat Berapa lama isu GitHub disimpan. |
| Cara mematikannya | Tiada apa-apa dihantar melainkan anda menghantarnya. |
| Cara memohon pemadaman | E-mel kami (lihat Contact) dengan bank yang anda laporkan. Kami membalas dalam masa 21 hari. |
<!-- code: kira_app/lib/services/kira_service_impl.dart (bankTemplate) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (shareBankTemplate) -->
<!-- code: kira_app/lib/core/statement_template.dart (statementTemplate) -->
<!-- code: kira_app/lib/state/import_queue.dart (shareLayout) -->
<!-- code: kira_app/lib/ui/widgets/layout_offer_card.dart -->
<!-- code: workers/merchant-report/src/index.ts (templateIssueBody) -->

### Failed Import Report

Apabila Kira tidak dapat membaca sesuatu fail, anda boleh memilih "Report this" pada fail itu. Kira menunjukkan keseluruhan laporan sebelum apa-apa dihantar. Ia hanya dihantar apabila anda mengetik Send. Anda boleh membatalkannya sehingga ia dihantar.

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Ringkasan sebab fail itu tidak dapat dibaca: rujukan bagi fail itu (tidak pernah namanya), bank jika diketahui, berapa kali ia gagal, versi Kira, platform, dan pada Android memori peranti. Juga kiraan, saiz dan masa bagi setiap halaman, dan di mana pembacaan terhenti, dengan jenis ralat dan bingkai tindanan (stack frames). Tidak pernah teks Statement, jumlah, nama fail atau mesej ralat. Kod hantar yang dibuat oleh Kira turut dihantar bersama. |
| PDF | PDF itu sendiri hanya dihantar jika anda menanda "Also send the PDF". Kotak itu dimatikan melainkan anda menandanya. Hanya PDF yang boleh dilampirkan, tidak pernah fail CSV. |
| Sebab | Supaya Noah boleh membetulkan apa yang tidak kena apabila Kira membaca fail anda. |
| Ke mana ia pergi | Worker laporan Kira di Cloudflare. Ia menyimpan laporan itu, dan PDF jika anda menanda kotak itu, dalam bucket Cloudflare R2 (stor fail) di bawah kod hantar anda. Ia juga memfailkan isu GitHub persendirian yang menamakan kod hantar, menyatakan sama ada PDF dilampirkan dan menyatakan di mana laporan itu disimpan. Isu itu tidak mengandungi laporan. |
| Lokasi bucket | Amerika Syarikat. |
| Siapa yang melihatnya | Laporan yang anda pilih untuk dihantar dibaca oleh Noah dan ejen yang bekerja di bawah akaunnya. Cloudflare dan GitHub mengendalikannya untuk menghantarnya. |
| Berapa lama ia disimpan | Dalam bucket R2, satu peraturan pada bucket memadam setiap objek 90 hari selepas ia ditulis. <!-- needs Noah: confirm the 90-day lifecycle rule is set on the bucket --> Isu GitHub: lihat Berapa lama isu GitHub disimpan. |
| Cara mematikannya | Tiada apa-apa dihantar melainkan anda mengetik Send. |
| Cara memohon pemadaman | Gunakan Withdraw pada skrin Sent, yang Kira tunjukkan sekali sahaja, sejurus selepas anda menghantar. Withdraw memadam laporan dan PDF daripada bucket dan menutup isu GitHub. Kod hantar ialah satu-satunya kunci kepada laporan anda. Jika penghantaran dibatalkan atau tamat masa, Kira meminta sekali untuk menariknya balik dengan kodnya. Jika permintaan itu gagal, salinan yang disimpan kekal sehingga peraturan 90 hari memadamnya. |
<!-- code: kira_app/lib/services/failed_import_report.dart (failedImportReport) -->
<!-- code: kira_app/lib/services/failed_import_report.dart (newSendCode) -->
<!-- code: kira_app/lib/services/parse_trace.dart (ParseTrace) -->
<!-- code: kira_app/lib/ui/screens/import_report_sheet.dart (_ReportSheetState) -->
<!-- code: kira_app/lib/ui/screens/import_report_sheet.dart (_SentScreen) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (reportFailedImport) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (withdrawReport) -->
<!-- code: workers/merchant-report/src/index.ts (handleFailedImport) -->
<!-- code: workers/merchant-report/src/index.ts (failedImportIssue) -->
<!-- code: workers/merchant-report/src/index.ts (handleWithdraw) -->
<!-- code: workers/merchant-report/README.md (Deploying the routes) -->
<!-- code: docs/adr/0007-failed-import-reports.md -->

Withdraw bagi Failed Import Report menutup isu GitHub tetapi tidak memadamnya. Ia kemudian dipadam seperti yang dinyatakan oleh bahagian seterusnya.

### Feedback Report

Dalam binaan nightly dan debug Kira (tidak pernah binaan stable), anda boleh menghantar kepada pasukan Kira satu nota tentang skrin yang sedang anda gunakan, daripada Send feedback dalam menu, dengan menggoncang telefon atau tablet anda, atau apabila Kira memintanya sekali-sekala. Kira menunjukkan semua yang akan dihantar di bawah "See exactly what Kira sends" sebelum apa-apa dihantar. Ia hanya dihantar apabila anda mengetik Send. Anda boleh membatalkannya sehingga ia dihantar.

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Nota yang anda taip, jika anda menaipnya. Skrin yang dirujuk nota itu, dengan namanya. Jenis yang anda pilih, jika anda memilihnya. Versi dan binaan Kira, dan platform. Daripada permintaan selepas ralat, jenis ralat itu, di mana dalam kod ia berlaku (fail dan baris) dan bilakah, jika "Include the error" kekal ditanda; tidak pernah mesej ralat itu. Kod hantar yang dibuat oleh Kira turut dihantar bersama. Tiada yang lain: tiada nama, akaun, Statement atau fail. |
| Selepas ralat | Apabila Kira menemui ralat yang tidak dijangkanya, ia hanya menyimpan pada peranti anda jenis ralat itu, di mana dalam kod ia berlaku (fail dan baris), masanya dan skrin yang sedang anda gunakan. Tidak pernah mesejnya, yang boleh memetik Statement anda. Kali seterusnya anda membuka Kira, Home bertanya sekali sama ada anda mahu memberitahu pasukan tentangnya. Jika ya, helaian itu dibuka dengan "Include the error" ditanda; nyahtanda dan ralat itu kekal pada peranti anda. Walau apa pun, Kira melupakannya selepas pembukaan itu. |
| Tangkapan skrin | Gambar skrin yang anda datang daripadanya hanya dihantar jika anda menanda "Attach a screenshot". Kotak itu dimatikan melainkan anda menandanya. Sebelum anda melihat gambar itu, Kira mengaburkan setiap jumlah padanya dan memberitahu anda berapa banyak. Anda boleh mengaburkan lebih banyak, menunjukkan jumlah yang telah dikaburkan Kira, atau memangkas gambar itu. Apa yang dihantar ialah gambar yang anda lihat, dengan kabur dan pangkasan anda dikenakan. Kira tidak dapat mencari nama, huraian atau nombor akaun, jadi ia kekal boleh dibaca melainkan anda mengaburkan atau memangkasnya. Tangkapan sebelum dikaburkan disimpan dalam memori peranti anda sahaja. Kira tidak pernah menunjukkannya, tidak pernah menghantarnya, tidak pernah menyimpannya ke dalam fail, dan membuangnya apabila anda menghantar atau membatalkan. |
| Sebab | Supaya Noah boleh melihat apa yang anda maksudkan dan membetulkannya. |
| Ke mana ia pergi | Worker laporan yang sama di Cloudflare seperti Failed Import Report. Ia menyimpan nota itu (bersama ralat, jika anda menyertakannya), dan tangkapan skrin jika anda menanda kotak itu, dalam bucket Cloudflare R2 (stor fail) yang sama di bawah kod hantar anda. Ia juga memfailkan isu GitHub persendirian yang menamakan kod hantar, jenis, skrin, versi Kira, nota anda dan jenis, tempat dan masa ralat jika anda menyertakannya, menyatakan sama ada tangkapan skrin dilampirkan dan menyatakan di mana ia disimpan. Tangkapan skrin itu tidak berada dalam isu. |
| Lokasi bucket | Lihat Failed Import Report. |
| Siapa yang melihatnya | Laporan yang anda pilih untuk dihantar dibaca oleh Noah dan ejen yang bekerja di bawah akaunnya. Cloudflare dan GitHub mengendalikannya untuk menghantarnya. |
| Berapa lama ia disimpan | Dalam bucket R2, peraturan yang sama seperti bagi Failed Import Report memadam setiap objek 90 hari selepas ia ditulis. Isu GitHub: lihat Berapa lama isu GitHub disimpan. |
| Cara mematikannya | Tiada apa-apa dihantar melainkan anda mengetik Send, dan tangkapan skrin hanya jika anda menanda kotaknya. Feedback Report dihantar sama ada Usage Stats dihidupkan atau dimatikan, dan menghantarnya tidak merekodkan sebarang peristiwa Usage Stats. Settings › You › Shake to send feedback mematikan goncangan itu, dan Settings › You › Ask me for feedback now and then mematikan permintaan Kira, termasuk permintaan selepas ralat. |
| Cara memohon pemadaman | Gunakan Withdraw pada skrin Sent, yang Kira tunjukkan sekali sahaja, sejurus selepas anda menghantar. Withdraw memadam nota dan tangkapan skrin daripada bucket dan menutup isu GitHub. Kod hantar ialah satu-satunya kunci kepada laporan anda, dan Kira tidak menyimpan sebarang kod selepas skrin itu ditutup. Jika penghantaran dibatalkan atau tamat masa, Kira meminta sekali untuk menariknya balik dengan kodnya. Jika permintaan itu gagal, salinan yang disimpan kekal sehingga peraturan 90 hari memadamnya. |
<!-- code: kira_app/lib/ui/widgets/feedback_report_sheet.dart (_FeedbackSheetState) -->
<!-- code: kira_app/lib/ui/widgets/feedback_report_sheet.dart (FeedbackSendsList) -->
<!-- code: kira_app/lib/ui/widgets/feedback_report_sheet.dart (FeedbackErrorDetails) -->
<!-- code: kira_app/lib/ui/widgets/feedback_ask_banner.dart (FeedbackAskSlot) -->
<!-- code: kira_app/lib/services/app_log.dart (ErrorFacts) -->
<!-- code: kira_app/lib/state/app_store.dart (lastErrorKey) -->
<!-- code: kira_app/lib/ui/widgets/screenshot_redaction.dart (captureScreen) -->
<!-- code: kira_app/lib/ui/widgets/screenshot_redaction.dart (ScreenCapture) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (sendFeedback) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (withdrawReport) -->
<!-- code: workers/merchant-report/src/index.ts (FEEDBACK_ROUTE) -->
<!-- code: workers/merchant-report/src/index.ts (feedbackIssue) -->
<!-- code: docs/adr/0011-feedback-report-screenshot.md -->

Withdraw bagi Feedback Report menutup isu GitHub tetapi tidak memadamnya. Ia kemudian dipadam seperti yang dinyatakan oleh bahagian seterusnya.

### Receipt Report

Apabila Kira membaca Receipt anda dengan salah, anda boleh menghantar laporan kepada pasukan Kira. Anda menghantarnya daripada "Report this reading", pada How Kira read it dan pada What Kira read, atau daripada "Report this photo", pada foto yang tidak dapat dibaca Kira. Kira menunjukkan keseluruhan laporan sebelum apa-apa dihantar. Ia hanya dihantar apabila anda mengetik Send. Anda boleh membatalkannya sehingga ia dihantar.

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Label pendek bagi Receipt itu, dibuat daripada fotonya (tidak pernah nama failnya). Nombor binaan Kira dan nama enjin OCR. ID kedai dalam Merchant Directory Kira, jika Kira mengetahuinya. Apa yang tidak kena: jenis yang anda pilih, atau pertimbangan Kira sendiri tentang foto yang tidak dapat dibacanya. Satu kotak yang anda tuju, sebagai pecahan foto itu, dengan apa ia (kedai, tarikh, masa, jumlah, cara anda membayar, atau satu item) dan setakat mana Kira yakin. Sama ada item-item itu berjumlah sama dengan jumlah keseluruhan. Sama ada foto dilampirkan. Kod hantar yang dibuat oleh Kira turut dihantar bersama. Tidak pernah perkataan, harga atau tarikh pada resit, atau digit kad. |
| Foto | Foto Receipt itu hanya dihantar jika anda menanda "Also send the photo". Kotak itu dimatikan melainkan anda menandanya. Apa yang dihantar ialah PNG tegak yang dibuat oleh Kira pada peranti anda daripada foto yang dibacanya, tanpa metadata fail itu. Ia bukan fail yang anda pilih. Ia ialah resit sebenar anda, lengkap dengan digit kad. Kira menunjukkan saiznya sebelum anda menghantar. Jika anda menanda kotak itu kemudian menyahtandanya, tiada foto dihantar. |
| Sebab | Supaya Noah boleh melihat di mana Kira tersilap membaca resit dan membetulkan cara Kira membaca resit seperti itu. |
| Ke mana ia pergi | Worker laporan yang sama di Cloudflare seperti Failed Import Report. Ia menyimpan laporan itu, dan foto jika anda menanda kotak itu, dalam bucket Cloudflare R2 (stor fail) yang sama di bawah kod hantar anda. Ia juga memfailkan isu GitHub persendirian yang menamakan kod hantar, menyatakan sama ada foto dilampirkan dan menyatakan di mana ia disimpan. Laporan dan foto itu tidak berada dalam isu. |
| Lokasi bucket | Lihat Failed Import Report. |
| Siapa yang melihatnya | Laporan yang anda pilih untuk dihantar dibaca oleh Noah dan ejen yang bekerja di bawah akaunnya. Cloudflare dan GitHub mengendalikannya untuk menghantarnya. |
| Berapa lama ia disimpan | Dalam bucket R2, peraturan yang sama seperti bagi Failed Import Report memadam setiap objek 90 hari selepas ia ditulis. Isu GitHub: lihat Berapa lama isu GitHub disimpan. |
| Cara mematikannya | Tiada apa-apa dihantar melainkan anda mengetik Send, dan foto hanya jika anda menanda kotaknya. Tiada apa-apa disimpan dalam baris gilir atau dicuba semula di latar belakang. |
| Cara memohon pemadaman | Gunakan Withdraw pada skrin Sent, yang Kira tunjukkan sekali sahaja, sejurus selepas anda menghantar. Withdraw memadam laporan dan foto daripada bucket dan menutup isu GitHub. Kod hantar ialah satu-satunya kunci kepada laporan anda, dan Kira tidak menyimpan sebarang kod selepas skrin itu ditutup. Jika penghantaran dibatalkan atau tamat masa, Kira meminta sekali untuk menariknya balik dengan kodnya. Jika permintaan itu gagal, salinan yang disimpan kekal sehingga peraturan 90 hari memadamnya. |
<!-- code: kira_app/lib/ui/screens/receipt_report_sheet.dart (_ReceiptReportSheetState) -->
<!-- code: kira_app/lib/ui/screens/receipt_report_sheet.dart (showReceiptReportSheet) -->
<!-- code: kira_app/lib/services/receipt_report.dart (receiptReport) -->
<!-- code: kira_app/lib/services/receipt_report.dart (receiptRef) -->
<!-- code: kira_app/lib/services/photo_decoder.dart (receiptReportPhoto) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (reportReceipt) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (withdrawReport) -->
<!-- code: workers/merchant-report/src/index.ts (RECEIPT_REPORT_ROUTE) -->
<!-- code: workers/merchant-report/src/index.ts (handleWithdraw) -->
<!-- code: docs/adr/0009-receipt-photos.md -->

Withdraw bagi Receipt Report menutup isu GitHub tetapi tidak memadamnya. Ia kemudian dipadam seperti yang dinyatakan oleh bahagian seterusnya.

### Berapa lama isu GitHub disimpan

Ini untuk isu yang ditinggalkan oleh Merchant Report, Bank Layout Report, Failed Import Report, Feedback Report dan Receipt Report di GitHub. Isu-isu ini "akan dipadam secara automatik selepas ditangani atau oleh automasi yang akan memadamnya selepas 90 hari tidak diakses." <!-- needs Noah: the deletion automation (#676) runs, and what "addressed" and "not accessed" mean -->
<!-- code: workers/merchant-report/src/index.ts (handleWithdraw) -->
<!-- code: docs/adr/0007-failed-import-reports.md -->

### Backup

Backup ialah satu fail `.kira` yang anda buat. Ia mengandungi salinan pangkalan data anda, PDF Statement dan susun atur mereka, foto Receipt anda, tetapan langkah alu-aluan dan kemas kini anda, matlamat yang sudah diraikan, dan senarai kandungannya. Ia tidak pernah mengandungi token Wise atau log masuk Nextcloud anda. Kira menyulitkannya dengan AES-256-GCM, menggunakan kunci yang dibuat daripada frasa laluan anda dengan Argon2id.

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Fail `.kira` yang disulitkan. |
| Sebab | Supaya anda boleh menyimpan salinan data anda dan memulihkannya pada peranti ini atau peranti lain. |
| Ke mana ia pergi | Fail yang anda simpan di tempat pilihan anda, menggunakan dialog simpan peranti anda, atau pelayan Nextcloud anda sendiri (lihat Nextcloud). Pada Android dialog simpan mungkin menawarkan folder awan. Di mana anda menyimpannya terpulang kepada anda, dan peraturan tempat itu sendiri terpakai. |
| Siapa yang melihatnya | Tiada sesiapa di Kira. Kami tidak pernah menerima Backup. Sesiapa yang memegang fail itu dan frasa laluan anda boleh membukanya. |
| Berapa lama ia disimpan | Di mana anda menyimpannya, sehingga anda memadamnya. |
| Cara mematikannya | Backup dibuat hanya apabila anda menjalankannya. Tiada Backup automatik. |
| Cara memohon pemadaman | Padam fail itu sendiri. Kira tidak menyimpan salinan. |
<!-- code: kira_app/lib/backup/kira_file.dart (writeKiraFile) -->
<!-- code: kira_app/lib/backup/backup_io.dart (KiraBackup.create) -->
<!-- code: kira_app/lib/backup/backup_io.dart (KiraBackup.save) -->
<!-- code: kira_app/lib/backup/backup_io.dart (backupPrefKeys) -->
<!-- code: kira_app/lib/ui/widgets/backup_settings.dart -->
<!-- code: CONTEXT.md (Backup) -->

Export dan Backup juga cara anda mengeluarkan data anda. Export menulis Statement Reconciled anda ke CSV atau Excel. Statement dalam Needs Review ditinggalkan daripada Export.
<!-- code: CONTEXT.md (Export) -->

### Nextcloud

Anda boleh menghantar Backup ke pelayan Nextcloud anda sendiri. Anda log masuk melalui pelayan anda sendiri dalam pelayar, melalui HTTPS sahaja. Kira menyimpan alamat pelayan, nama log masuk anda dan kata laluan aplikasi dalam storan selamat peranti anda. Kira tidak menghantarnya kepada kami.

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Kepada pelayan anda: log masuk, fail ujian kecil yang Kira tulis dan padam untuk menyemak sambungan, dan setiap fail Backup, dalam folder bernama "Kira Backups" atau folder yang anda pilih. |
| Sebab | Supaya anda boleh menyimpan Backup di pelayan anda sendiri. |
| Ke mana ia pergi | Pelayan Nextcloud anda sendiri, pada alamat yang anda berikan. |
| Siapa yang melihatnya | Sesiapa yang mengendalikan pelayan itu. Backup disulitkan dengan frasa laluan anda. |
| Berapa lama ia disimpan | Sehingga anda memadamnya daripada pelayan anda. |
| Cara mematikannya | Nextcloud dimatikan sehingga anda menyambungkannya. Untuk berhenti, gunakan Remove Nextcloud dalam Settings. Itu melupakan sambungan pada peranti anda. Backup yang sudah ada pada pelayan anda kekal di sana. |
| Cara memohon pemadaman | Padam fail daripada pelayan anda. Kira tidak menyimpan salinan. |
<!-- code: kira_app/lib/backup/nextcloud.dart (Nextcloud.signIn) -->
<!-- code: kira_app/lib/backup/nextcloud.dart (SecureNextcloudStore) -->
<!-- code: kira_app/lib/backup/nextcloud.dart (Nextcloud.remove) -->
<!-- code: kira_app/lib/ui/widgets/backup_settings.dart (_remove) -->

### Connect Wise

Connect Wise membaca baki Wise anda sendiri. Ia dimatikan sehingga anda menyambungkannya, dan sesetengah binaan Kira tidak menawarkannya. Anda log masuk di wise.com dalam pelayar. Kemudian kod log masuk, token Wise anda, profil anda, baki anda dan penyata baki anda melalui Worker Wise Kira di Cloudflare kepada Wise, dan kembali. Worker itu memegang rahsia klien Wise Kira dan tidak menyimpan apa-apa. Pada peranti anda, Kira membuat satu Account bagi setiap baki atau jar Wise, dan Statement serta Transaction daripada apa yang dibacanya.
<!-- code: kira_app/lib/services/wise_browser_io.dart (openWiseBrowser) -->
<!-- code: kira_app/lib/services/wise_api.dart (WiseConfig) -->
<!-- code: kira_app/lib/services/wise_api.dart (SecureWiseTokenStore) -->
<!-- code: kira_app/lib/state/features.dart (Feature.wiseApi) -->
<!-- code: workers/wise-oauth/src/index.ts (PROXIED) -->
<!-- code: workers/wise-oauth/README.md -->
<!-- code: CONTEXT.md (Connect Wise) -->

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Kod log masuk dan token Wise anda, untuk mendapatkan dan memperbaharui akses. Kemudian permintaan untuk profil, baki dan penyata baki anda. Ini baca-sahaja. |
| Sebab | Untuk membaca baki Wise anda sendiri ke dalam Kira. |
| Ke mana ia pergi | Wise, melalui Worker Wise Kira di Cloudflare. Wise mengendalikan data anda di bawah terma dan notis privasinya sendiri, yang menyatakan di mana. |
| Siapa yang melihatnya | Wise, sebagai penyedia anda sendiri. Worker itu meneruskan permintaan dan tidak menyimpan apa-apa. |
| Berapa lama ia disimpan | Kira menyimpan token Wise anda dalam storan selamat peranti anda sehingga anda memilih Disconnect atau Wise menamatkan akses itu. Wise menyimpan data akaun anda di bawah peraturannya sendiri. |
| Cara mematikannya | Disconnect dalam tetapan Connect Wise Kira. Itu melupakan token pada peranti anda. |
| Cara memohon pemadaman | Disconnect, kemudian alih keluar Kira dalam tetapan Wise anda. Wise tidak mempunyai cara untuk aplikasi membatalkan aksesnya sendiri, jadi hanya anda yang boleh melakukan langkah kedua itu. Kira tidak menyimpan salinan data Wise anda selain apa yang dibuatnya pada peranti anda: Account (dengan nombor akaun Wise, mata wang dan nama jar), Statement dan Transaction. |
<!-- code: kira_app/lib/services/wise_api.dart (WiseConfig, SecureWiseTokenStore) -->
<!-- code: kira_app/lib/ui/widgets/wise_connect_card.dart -->
<!-- code: CONTEXT.md (Connect Wise) -->

### Permintaan kepada Worker kami, dan log Cloudflare

Worker laporan dan Worker Wise Kira berjalan di Cloudflare. Cloudflare menerima setiap permintaan kepadanya, dan lognya merekodkan setiap permintaan. Alamat permintaan (URL-nya) ada dalam log itu. Bagi Connect Wise, alamat itu termasuk nombor yang Wise berikan kepada profil dan baki anda. Kod Worker itu sendiri tidak merekodkan apa yang anda hantar.

Worker laporan juga menggunakan alamat internet setiap permintaan untuk menghadkan bilangan laporan yang boleh dihantar oleh satu alamat, iaitu 5 seminit. Ia menyimpan satu kiraan berapa banyak laporan difailkan pada hari itu, tanpa alamat atau kandungan.

| Soalan | Jawapan |
|---|---|
| Apa yang diterima Cloudflare | Setiap permintaan kepada Worker laporan atau Worker Wise, bersama alamat internet asalnya. |
| Sebab | Untuk menjalankan Worker, dan untuk menghalang satu alamat membanjiri Worker laporan. |
| Siapa yang melihatnya | Noah, dalam akaun Cloudflare. Cloudflare, sebagai hos. |
| Berapa lama ia disimpan | 90 hari. |
| Cara mematikannya | Jangan hantar laporan dan jangan gunakan Connect Wise. |
| Cara memohon pemadaman | Log dipadam apabila tempoh penyimpanan di atas tamat. |
<!-- code: workers/merchant-report/src/index.ts (readJson) -->
<!-- code: workers/merchant-report/src/index.ts (DailyReportCounter) -->
<!-- code: workers/merchant-report/wrangler.jsonc (observability, ratelimits) -->
<!-- code: workers/wise-oauth/wrangler.jsonc (observability) -->
<!-- code: workers/wise-oauth/src/index.ts (PROXIED) -->

### Semakan kemas kini

Kira menyemak versi baharunya sendiri dalam setiap binaan kecuali binaan Google Play, yang dikemas kini oleh Google Play. Semakan ini bermula tanpa anda mengetik apa-apa.

| Soalan | Jawapan |
|---|---|
| Apa yang dihantar | Permintaan untuk senarai keluaran, kira-kira setiap 30 minit semasa Kira terbuka di hadapan, dan apabila anda memilih Check for updates. Apabila anda mengemas kini, permintaan untuk fail checksum dan fail keluaran. Kira tidak menambah apa-apa tentang anda kepadanya. Seperti mana-mana permintaan, ia menunjukkan alamat internet anda kepada hos. Dalam pelayar, halaman itu juga bertanya tapak yang menyajikannya sama ada terdapat versi baharu. |
| Sebab | Supaya anda dimaklumkan apabila versi baharu sedia. |
| Ke mana ia pergi | Bucket Cloudflare R2 awam (stor fail) yang menyimpan keluaran Kira. |
| Lokasi bucket | Amerika Syarikat. |
| Siapa yang melihatnya | Noah, dalam akaun Cloudflare. Cloudflare, sebagai hos. |
| Berapa lama ia disimpan | Tiada apa-apa tentang anda disimpan oleh Kira. Log permintaan Cloudflare untuk bucket ini disimpan selama 90 hari. |
| Cara mematikannya | Settings › Tell me when an update is ready. Mematikannya menghentikan semakan automatik. Check for updates masih menghantar permintaan apabila anda memilihnya. Binaan Google Play tiada semakan kemas kini. |
| Cara memohon pemadaman | Kira tidak menghantar ID atau butiran peribadi bersama permintaan ini, jadi tiada apa-apa milik anda untuk Kira cari. |
<!-- code: kira_app/lib/update/update_checker.dart (kiraReleasesUrl) -->
<!-- code: kira_app/lib/update/update_controller.dart (autoCheckInterval) -->
<!-- code: kira_app/lib/update/update_controller.dart (createUpdateController) -->
<!-- code: kira_app/lib/update/release.dart (kPlayBuild) -->
<!-- code: kira_app/lib/update/update_downloader.dart (fetchChecksums) -->
<!-- code: kira_app/lib/update/update_downloader.dart (downloadVerified) -->
<!-- code: kira_app/lib/update/web_update_host_web.dart -->
<!-- code: kira_app/lib/ui/screens/settings_screen.dart ("Tell me when an update is ready") -->

### Pautan ke aplikasi dan tapak lain

Sesetengah butang membuka aplikasi atau tapak lain. Kira tidak menambah data anda kepadanya. Ia ialah halaman Wise untuk log masuk, halaman pelayan Nextcloud anda (untuk log masuk, dan dari skrin storan penuh), terma penggunaan set data Bank Negara Malaysia, dan aplikasi HSBC Malaysia, OCBC Malaysia, TNG eWallet dan Wise. Jika salah satu aplikasi itu tidak dipasang, Kira membuka halaman Google Play-nya.
<!-- code: kira_app/lib/ui/screens/settings_screen.dart (_ExchangeRatesRow) -->
<!-- code: kira_app/lib/services/wise_browser_io.dart (openWiseBrowser) -->
<!-- code: kira_app/lib/backup/nextcloud.dart (Nextcloud.signIn) -->
<!-- code: kira_app/lib/ui/screens/statement_guides_screen.dart (kira/apps) -->
<!-- code: kira_app/android/app/src/main/kotlin/com/originalbyteme/kira_app/MainActivity.kt (open) -->

## Apa yang boleh dicapai Kira pada peranti anda

Pada Android, Kira memegang kebenaran ini (Android memberikan sebahagiannya tanpa bertanya):

- Internet, untuk aliran di atas.
- Keadaan rangkaian, yang dibaca oleh pustaka PostHog untuk mengetahui sama ada anda menggunakan Wi-Fi atau data mudah alih (lihat Usage Stats).
- Kamera, untuk mengambil foto Receipt.
- Storan, pada Android 9 dan lebih lama sahaja: pustaka kamera mengisytiharkannya, dan Kira tidak pernah memintanya.
- Pemberitahuan, untuk menunjukkan kemajuan import dan peringatan Statement bulanan.
- Perkhidmatan latar depan (penyegerakan data), untuk mengekalkan import berjalan semasa Kira berada di latar belakang.
- Getar, supaya pemberitahuan boleh menggetarkan telefon anda.
- Jalankan semasa permulaan, untuk menetapkan semula peringatan Statement bulanan selepas telefon anda dimulakan semula.
- Pasang pakej, dalam binaan selain binaan Google Play, untuk menyerahkan kemas kini yang dimuat turun kepada pemasang Android.

Kira juga boleh menyemak sama ada aplikasi HSBC Malaysia, OCBC Malaysia, TNG eWallet dan Wise dipasang, supaya ia boleh membukanya untuk anda. Kira tidak meminta kebenaran untuk membaca mesej SMS anda.
<!-- code: kira_app/android/app/src/main/AndroidManifest.xml (uses-permission, queries) -->
<!-- code: kira_app/android/app/src/play/AndroidManifest.xml (REQUEST_INSTALL_PACKAGES removed) -->

## Sandaran Android sendiri

Kira tidak mematikan sandaran Android sendiri. Android mungkin menyalin data Kira pada telefon anda ke Akaun Google anda, dan memulihkannya pada telefon baharu. Itu sandaran Google, bukan Backup Kira. Kira tidak menghantarnya, tidak dapat melihatnya dan tidak dapat memadamnya.
<!-- code: kira_app/android/app/src/main/AndroidManifest.xml (application) -->

Halaman bantuan Google [Back up or restore data on your Android device](https://support.google.com/android/answer/2819582) menyatakan apa yang dicakupi oleh sandarannya: "Apps and app data" (aplikasi dan data aplikasi) antaranya. Ia juga menyatakan "Not all apps can back up or restore all settings and data" (tidak semua aplikasi boleh membuat sandaran atau memulihkan semua tetapan dan data).

Untuk mematikan sandaran Android, halaman itu menyatakan: ketik Settings, kemudian Google, kemudian All services, kemudian di bawah "Backup and restore" ketik Backup, dan matikan "Backup by Google One". Ini mematikan sandaran untuk seluruh telefon. Halaman itu tidak menawarkan suis untuk Kira sahaja. Ia juga menyatakan sesetengah langkahnya hanya berfungsi pada Android 9 dan ke atas.

## Binaan desktop dan web

Pada komputer, Kira menyimpan pangkalan data dan Export anda dalam folder Documents anda. Perkhidmatan penyegerakan atau sandaran untuk folder itu, seperti OneDrive, mungkin menyalinnya ke pelayannya sendiri. Salinan itu mengikut peraturan perkhidmatan itu, bukan peraturan Kira. Untuk menghentikannya, matikan penyegerakan untuk folder itu, atau untuk fail itu, dalam perkhidmatan tersebut.
<!-- code: kira_app/lib/db/database.dart (AppDatabase.open) -->
<!-- code: kira_app/lib/export/export_saver_io.dart (saveExport) -->

Dalam pelayar, Kira menyimpan data anda dalam storan pelayar itu pada peranti anda. Binaan web tiada Backup dan tiada Usage Stats, dan Export dimuat turun melalui pelayar. Pelayar mungkin mengambil fon gantian untuk aksara yang tiada dalam fon yang disertakan daripada fonts.gstatic.com, iaitu milik Google. Itu menunjukkan alamat internet pelayar kepada Google.
<!-- code: kira_app/lib/db/database.dart (AppDatabase.open) -->
<!-- code: kira_app/lib/backup/backup_web.dart -->
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsFor) -->
<!-- code: kira_app/web/flutter_bootstrap.js -->

## Siapa yang mengendalikan data dan di mana

| Penyedia | Di mana | Untuk apa |
|---|---|---|
| PostHog | Amerika Syarikat (awan AS PostHog) | Usage Stats, untuk menambah baik Kira. |
| Cloudflare | Cloudflare, Inc. ialah syarikat AS. Worker-nya berjalan di rangkaiannya di banyak negara. Lokasi bucket R2-nya dinyatakan di bawah Failed Import Report dan Semakan kemas kini. | Menjalankan Worker laporan dan Worker Wise Kira, menyimpan Failed Import Report, Feedback Report dan Receipt Report, dan menyimpan fail keluaran Kira. |
| GitHub | GitHub menyatakan ia menyimpan dan memproses data di beberapa tempat, termasuk Amerika Syarikat. | Menyimpan Merchant Report, Bank Layout Report, serta isu Failed Import Report, Feedback Report dan Receipt Report dalam repositori persendirian, supaya apa yang tidak kena boleh dibetulkan. |
| Wise | Notis privasi Wise sendiri menyatakan di mana. | Connect Wise, untuk membaca baki Wise anda sendiri. |
| Anthropic | Amerika Syarikat | Menjalankan model bahasa yang digunakan oleh ejen yang membaca laporan. |

Notis privasi setiap penyedia terpakai bagi apa yang dipegangnya: [PostHog](https://posthog.com/privacy), [Cloudflare](https://www.cloudflare.com/privacypolicy/), [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement), [Wise](https://wise.com/gb/legal/privacy-notices).

Siapa yang melihat laporan: Noah dan ejen yang bekerja di bawah akaunnya, pada repositori GitHub persendirian. Merchant Report, Bank Layout Report dan isu bagi Failed Import Report, Feedback Report dan Receipt Report semuanya pergi ke sana.
<!-- code: workers/merchant-report/wrangler.jsonc (GITHUB_REPO) -->
<!-- code: workers/merchant-report/src/index.ts (github) -->
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsHost) -->
<!-- code: workers/wise-oauth/wrangler.jsonc (WISE_API) -->

## Mengapa data boleh keluar dari Malaysia

Usage Stats pergi ke PostHog di Amerika Syarikat. Laporan pergi ke Cloudflare dan GitHub, yang mengendalikan data di Amerika Syarikat dan negara lain. Laporan yang dibaca oleh ejen pergi kepada penyedia model bahasa yang dijalankan ejen itu, Anthropic di Amerika Syarikat. Persetujuan anda ialah asas untuk menghantarnya. Suis Usage Stats, dan Send bagi setiap laporan, ialah persetujuan itu. Keadaan suis Usage Stats, yang disimpan pada peranti anda, ialah rekod.
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsKey) -->
<!-- code: kira_app/lib/state/app_store.dart (usageStatsOn) -->
<!-- needs Noah: the basis for Connect Wise's and the update check's requests, which pass through Cloudflare outside Malaysia; question 21 named only the Usage Stats switch and each report's Send -->

## Pemadaman, pembetulan dan hak anda yang lain

Cara memohon pemadaman ada dalam setiap bahagian di atas. Ringkasnya:

- Failed Import Report, Feedback Report dan Receipt Report: tarik balik laporan itu pada skrin Sent, yang Kira tunjukkan sekali sahaja, sejurus selepas anda menghantar.
- Merchant Report dan Bank Layout Report: e-mel kami (lihat Contact) dengan kedai atau bank yang anda laporkan.
- Usage Stats: matikan Usage Stats, yang menghentikan kiraan baharu. Kiraan yang telah direkodkan tetapi belum dihantar masih pergi kepada PostHog. Kiraan yang sudah dihantar kekal dipautkan kepada ID peranti dan disimpan sehingga tempoh penyimpanan tamat (lihat Usage Stats).
- Wise: Disconnect dalam Kira, kemudian alih keluar Kira dalam tetapan Wise anda.
- Backup, Export atau fail pada pelayan anda sendiri: padamkannya sendiri.

Kira tiada log masuk pada hari ini, jadi kami tiada akaun anda untuk dicari. Kami hanya dapat mencari apa yang anda beritahu kami cara mencarinya, seperti kod hantar, atau kedai atau bank yang anda laporkan.

Anda boleh meminta kami memberi akses kepada data peribadi anda, meminta kami membetulkannya, menarik balik persetujuan anda, dan meminta data anda dalam bentuk yang boleh dipindahkan. Export dan Backup sudah memberikan data anda kepada anda sendiri. E-mel kami (lihat Contact). Kami membalas dalam masa 21 hari.

Jika pelanggaran data peribadi berlaku, kami memberitahu seperti yang dinyatakan oleh seksyen 12B Akta Perlindungan Data Peribadi 2010.

Tiada pegawai perlindungan data dinamakan sehingga ambang bagi satu dicapai.

## Kanak-kanak

Kira untuk orang berumur 18 tahun ke atas. Jika anda lebih muda, gunakan Kira bersama ibu bapa atau penjaga.

## Perubahan

Dasar ini mempunyai versi dan tarikh di bahagian atas. Perubahan dihantar bersama keluaran aplikasi yang memerlukannya, dan nota keluaran itu menamakannya.

Dasar ini meliputi aplikasi seperti keadaannya hari ini. Apabila Kira mendapat cara baharu untuk menghantar data, dasar ini dikemas kini dalam perubahan yang sama, dengan versi baharu.

## Bahasa

Dasar ini juga ada dalam bahasa Inggeris: [Privacy policy](privacy.md). Jika kedua-duanya berbeza, versi bahasa Inggeris yang diutamakan.

Dokumen kami yang lain ialah [Terms of use](terms.md), [Third-party notices](notices.md) dan [Security policy](security.md), dalam bahasa Inggeris sahaja.

## Contact

Untuk soalan, permintaan dan apa-apa perkara dalam dasar ini, e-mel noahrijkaard@gmail.com.
