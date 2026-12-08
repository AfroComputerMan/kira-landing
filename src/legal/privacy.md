# Privacy policy

Version 1.3, 11 November 2026

## Who we are

"We", "us" and "Noah" mean [developer name] <!-- needs Noah: his name as the policy prints it, the same as the Play listing's developer name -->, who makes Kira as an individual.

Kira is an app that reads your bank statements and your shop receipts on your own phone or computer and sorts your spending. This policy says what Kira does with your data, what can leave your device, who receives it, how long they keep it, and how to turn it off or ask for it to be deleted.

It covers the Kira app as it is today. When Kira gains a new way to send data, this policy changes with it (see Changes).

Words with capitals, such as Statement, Transaction, Account, Backup, Export and Usage Stats, are the names Kira's screens use.

## The short version

We make four promises:

1. We never sell your data.
2. Kira never asks for your bank passwords and never reads your SMS messages.
3. Kira never sends a Statement to a language model. A report you choose to send is read by Noah and the agents working under his account.
4. No financial data leaves your device unless you send it or turn it on, apart from what Android's own backup or a desktop's own file sync copies.
<!-- code: kira_app/android/app/src/main/AndroidManifest.xml (uses-permission) -->
<!-- code: docs/adr/0001-deterministic-extraction-over-vlm.md -->

## What stays on your device

Kira reads your PDFs, CSV files and photos on your device. Scanned pages and Receipt photos are read with OCR that runs on your device, not in the cloud.
<!-- code: docs/adr/0008-indra-is-the-ocr-engine.md -->
<!-- code: docs/adr/0009-receipt-photos.md -->

Kira keeps these on your device until you delete them:

- Your Statements, Transactions, Accounts, rules, Categories, Budgets and the other things you enter. They are in a database on your device. In a browser they are in that browser's storage.
- Each Statement's Preview: its PDF and where Kira read each Transaction. They are in Kira's app folder on your device.
- Your Receipt photos. They are in Kira's app folder on your device, and in a browser they are in that browser's storage. A Receipt photo stays on your device. It leaves in a Backup you make or, only when you tick its box in a Receipt Report, as an upright PNG without the file's metadata, which Kira keeps for up to 90 days and you can withdraw (see Receipt Report).
- Your Exports. Kira writes each one to a file on your device. On a computer that is your Documents folder, and in a browser it is a download.
- Your settings, including whether Usage Stats are on.
<!-- code: kira_app/lib/db/database.dart (AppDatabase.open) -->
<!-- code: kira_app/lib/services/preview_cache_io.dart (previewDirectory) -->
<!-- code: kira_app/lib/services/preview_cache_web.dart (openPreviewCache) -->
<!-- code: kira_app/lib/services/receipt_photos_io.dart (receiptPhotoDirectory) -->
<!-- code: kira_app/lib/services/receipt_photos_web.dart (openReceiptPhotos) -->
<!-- code: kira_app/lib/export/export_saver_io.dart (saveExport) -->
<!-- code: kira_app/lib/export/export_saver_web.dart (saveExport) -->
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsKey) -->

If a Statement PDF is locked, Kira asks for the password that opens that file. Kira uses it on your device for that one attempt and then clears it. It is not a bank login, and it is not sent anywhere.
<!-- code: kira_app/lib/state/import_queue.dart (QueueEntry) -->
<!-- code: kira_app/lib/services/parse_trace.dart (ParseTrace) -->

### How your data is protected

Your data stays on your device, apart from what Android's own backup or a desktop's own file sync copies, or what you choose to send in a report (see below). The lock on your phone is what protects it.

A Backup is encrypted with a passphrase you choose. Kira has no way to recover a forgotten passphrase, so a Backup you can't open stays closed.

If you lose your phone, your data is only as safe as that phone's lock.

To report a security problem in Kira, see the [Security policy](security.md).
<!-- code: kira_app/lib/backup/kira_file.dart (writeKiraFile) -->
<!-- code: kira_app/lib/ui/widgets/backup_settings.dart (passphrase sheet) -->

## What can leave your device

Each part below says what is sent, why, where it goes, who sees it, how long it is kept, how to turn it off and how to ask for deletion. Nothing here is sent unless you start it (tap Send, turn a switch on, connect an account or make a Backup), except the update check, which is described on its own. Turning Usage Stats off also sends the counts still waiting and one more request, described under Usage Stats.

### Usage Stats

Usage Stats are anonymous counts of how Kira is used. They are off until you turn them on. Kira asks once in its welcome steps, and you can change your answer in Settings › Share usage stats. Some builds of Kira don't offer Usage Stats at all, and the web build never does. A build without them sends nothing for them.
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsFor) -->
<!-- code: kira_app/lib/state/features.dart (Feature.usageStats) -->
<!-- code: kira_app/lib/state/app_store.dart (usageStatsOn) -->

| Question | Answer |
|---|---|
| What is sent | Which screens you open and which welcome steps you saw. How each import went: the bank, whether OCR was needed, whether it balanced, how long it took, why it failed, and page and row counts as ranges, not exact numbers. When you set or clear a Category and on which screen, fix a Statement row, pick a bank Kira didn't detect, open To Sort or accept suggestions. When Kira is installed, updated, opened, or goes to the background. Errors Kira catches, including ones raised inside the packages it uses: their type and where in the code, never their message. With these go your device's system and screen size, its model on a phone, its language and time zone, Kira's version, and a random ID. On Android, iOS and macOS, PostHog's library also adds the device's maker and name, whether it is on Wi-Fi or mobile data, and Kira's package name. On Android it also adds the name of your mobile network, whether it is on Bluetooth, and the device's user agent (the text its system uses to name itself to websites). PostHog also works out your city, state and country from your internet address. |
| Never sent | Amounts, dates, balances, descriptions, Merchant or Category names, Account numbers or nicknames, bank names you typed, file names, error messages, or anything you type. |
| Why | To see which parts of Kira help and where people get stuck. |
| Where it goes | PostHog's US cloud, in the United States. |
| Who sees it | Noah, through PostHog. PostHog, the company, also holds it. |
| How long it is kept | [Usage Stats retention period] <!-- needs Noah: how long the PostHog project keeps Usage Stats events --> |
| Your internet address | PostHog works out your city, state and country from your internet address, and doesn't keep the address. <!-- needs Noah: confirm the PostHog project discards the internet address and drops the postcode and coordinates, as the Usage Stats sheet and CONTEXT.md say --> |
| How to turn it off | Settings › Share usage stats. Turning it off stops new counts. Counts recorded but not yet sent still go to PostHog, followed by one more request with the device ID that PostHog's library keeps, a new random ID, your time zone and details of the app and system (Kira's version, the system's name and version and, on Android, Kira's package name, build and the device type). That device ID is not forgotten: counts sent before stay linked to it and are kept until the retention period above ends. |
| How to ask for deletion | Turn Usage Stats off. That stops new counts, but the counts already sent stay linked to the device ID and are kept until the retention period above ends. |
<!-- code: kira_app/lib/services/usage_stats.dart (usageEventProperties) -->
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsHost) -->
<!-- code: kira_app/lib/services/usage_stats.dart (keepListed) -->
<!-- code: kira_app/lib/services/usage_stats.dart (PostHogUsageStats.disable) -->
<!-- code: kira_app/lib/ui/widgets/usage_stats_sheet.dart (usageRecordedLines) -->
<!-- code: CONTEXT.md (Usage Stats) -->

Turning Usage Stats on is your consent to send these counts to PostHog in the United States (see Why data may go outside Malaysia).

### Merchant Report

A Merchant Report tells us that a Transaction's Merchant was wrong or missing. You open it from the Transaction. Kira shows you what will be sent, and you can edit it, before anything leaves your device. It is sent only when you tap Send report.

| Question | Answer |
|---|---|
| What is sent | The counterparty text from the Transaction, with any run of six or more digits removed, which you can edit. The Merchant Kira matched, if any, and the Transaction's Category as it is now, which may be one you chose. A note, if you type one. The version of the Merchant Directory and of Kira. Amounts, dates and memos are never sent. |
| Why | So the Merchant Directory can be fixed by hand, and the fix ships in a later release of Kira. |
| Where it goes | Kira's report Worker (a small program that runs on Cloudflare), which files it as an issue on a private GitHub repository. |
| Who sees it | Noah and the agents working under his account, on that private repository. Cloudflare and GitHub handle it to deliver it. |
| How long it is kept | See How long the GitHub issues are kept. |
| How to turn it off | Nothing is sent unless you tap Send report. |
| How to ask for deletion | Email us (see Contact) with the shop you reported. We reply within 21 days. |
<!-- code: kira_app/lib/services/kira_service_impl.dart (reportMerchant) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (_fileIssue) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (kMerchantReportUrl) -->
<!-- code: kira_app/lib/ui/screens/transaction_detail_sheet.dart (_MerchantReportDialog) -->
<!-- code: workers/merchant-report/src/index.ts (issueBody) -->
<!-- code: workers/merchant-report/wrangler.jsonc (GITHUB_REPO) -->

### Bank Layout Report

When you name the bank of a Statement Kira couldn't place, Kira offers once for that Account to send the Statement's layout, so Kira can be taught that bank. Kira builds it on your device from the headings and labels of the Statement's first two pages. It shows you all of it, under "See what's shared", before anything is sent. It is sent only when you send it. "Not now" keeps it from being offered again in that session.

| Question | Answer |
|---|---|
| What is sent | The layout: every word inside a Transaction row is dropped. A word stays readable only if it is a word statements print, a short joining or product word such as "of", "to", "RM" or "savings", a month beside a day or year, or the bank's own name, whole and in order (and "Berhad" or "Bhd" after it). Every other word is masked to its shape, and every digit becomes a 9. Each line also carries the page it is on and its position on that page. Also the bank, or the name you typed for a bank you added, and Kira's version. Your name, your address, your Transactions, your Account number and every digit of a date or amount are never sent. |
| Why | So Kira can be taught that bank. |
| Where it goes | The same report Worker on Cloudflare, filed as an issue on the private GitHub repository. |
| Who sees it | Noah and the agents working under his account, on that private repository. Cloudflare and GitHub handle it to deliver it. |
| How long it is kept | See How long the GitHub issues are kept. |
| How to turn it off | Nothing is sent unless you send it. |
| How to ask for deletion | Email us (see Contact) with the bank you reported. We reply within 21 days. |
<!-- code: kira_app/lib/services/kira_service_impl.dart (bankTemplate) -->
<!-- code: kira_app/lib/services/kira_service_impl.dart (shareBankTemplate) -->
<!-- code: kira_app/lib/core/statement_template.dart (statementTemplate) -->
<!-- code: kira_app/lib/state/import_queue.dart (shareLayout) -->
<!-- code: kira_app/lib/ui/widgets/layout_offer_card.dart -->
<!-- code: workers/merchant-report/src/index.ts (templateIssueBody) -->

### Failed Import Report

When Kira can't read a file, you can choose "Report this" on that file. Kira shows you the whole report before anything is sent. It is sent only when you tap Send. You can cancel until it is sent.

| Question | Answer |
|---|---|
| What is sent | A summary of why the file couldn't be read: a reference for the file (never its name), the bank if known, how many times it failed, the version of Kira, the platform, and on Android the device's memory. Also counts, sizes and timings for each page, and where reading stopped, with the error's type and stack frames. Never Statement text, amounts, the file's name or an error's message. A send code that Kira makes goes with it. |
| The PDF | The PDF itself is sent only if you tick "Also send the PDF". The box is off unless you tick it. Only a PDF can be attached, never a CSV file. |
| Why | So Noah can fix what went wrong when Kira read your file. |
| Where it goes | Kira's report Worker on Cloudflare. It stores the report, and the PDF if you ticked the box, in a Cloudflare R2 bucket (a file store) under your send code. It also files a private GitHub issue that names the send code, says whether a PDF is attached and says where the report is stored. The issue doesn't hold the report. |
| Where the bucket is | [R2 bucket location] <!-- needs Noah: the country of the R2 bucket kira-failed-imports (Cloudflare's "Automatic" setting picks the region nearest the request that created the bucket) --> |
| Who sees it | A report you choose to send is read by Noah and the agents working under his account. Cloudflare and GitHub handle it to deliver it. |
| How long it is kept | In the R2 bucket, a rule on the bucket deletes each object 90 days after it was written. <!-- needs Noah: confirm the 90-day lifecycle rule is set on the bucket --> The GitHub issue: see How long the GitHub issues are kept. |
| How to turn it off | Nothing is sent unless you tap Send. |
| How to ask for deletion | Withdraw the report on the Sent screen, which Kira shows once, right after you send. Withdrawing deletes the report and the PDF from the bucket and closes the GitHub issue. The send code is the only key to your report. If a send is cancelled or times out, Kira asks once to withdraw it with its code. If that request fails, the stored copy stays until the 90-day rule deletes it. |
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

Withdrawing a Failed Import Report closes the GitHub issue but doesn't delete it. It is then deleted as the next part says.

### Feedback Report

In nightly and debug builds of Kira (never the stable build), you can send the Kira team a note about the screen you are on, from Send feedback in the menu, by shaking your phone or tablet, or when Kira asks for one now and then. Kira shows you everything that will be sent under "See exactly what Kira sends" before anything is sent. It is sent only when you tap Send. You can cancel until it is sent.

| Question | Answer |
|---|---|
| What is sent | The note you type, if you type one. The screen it is about, by name. The kind you pick, if you pick one. The version and build of Kira and the platform. From the ask after an error, the error's type, where in the code it happened (a file and line) and when, if "Include the error" stays ticked; never the error's message. A send code that Kira makes goes with it. Nothing else: no name, account, Statement or file. |
| After an error | When Kira meets an error it didn't expect, it keeps on your device only the error's type, where in the code it happened (a file and line), the time and the screen you were on. Never its message, which can quote your Statement. The next time you open Kira, Home asks once whether you want to tell the team about it. If you do, the sheet opens with "Include the error" ticked; untick it and the error stays on your device. Either way Kira forgets it after that open. |
| The screenshot | A picture of the screen you came from is sent only if you tick "Attach a screenshot". The box is off unless you tick it. Before you see the picture, Kira blurs every amount on it and tells you how many. You can blur more, show an amount Kira blurred, or crop the picture. What is sent is the picture you see, with your blurs and crop applied. Kira can't find names, descriptions or account numbers, so they stay readable unless you blur or crop them. The capture before blurring is held in your device's memory only. Kira never shows it, never sends it, never saves it to a file, and drops it when you send or cancel. |
| Why | So Noah can see what you mean and fix it. |
| Where it goes | The same report Worker on Cloudflare as a Failed Import Report. It stores the note (with the error, if you included it), and the screenshot if you ticked the box, in the same Cloudflare R2 bucket (a file store) under your send code. It also files a private GitHub issue that names the send code, the kind, the screen, the version of Kira, your note and the error's type, place and time when you included it, says whether a screenshot is attached and says where it is stored. The screenshot is not in the issue. |
| Where the bucket is | See Failed Import Report. |
| Who sees it | A report you choose to send is read by Noah and the agents working under his account. Cloudflare and GitHub handle it to deliver it. |
| How long it is kept | In the R2 bucket, the same rule as for a Failed Import Report deletes each object 90 days after it was written. The GitHub issue: see How long the GitHub issues are kept. |
| How to turn it off | Nothing is sent unless you tap Send, and the screenshot only if you tick its box. A Feedback Report is sent whether Usage Stats are on or off, and sending one records no Usage Stats event. Settings › You › Shake to send feedback turns the shake off, and Settings › You › Ask me for feedback now and then turns Kira's asks off, the one after an error included. |
| How to ask for deletion | Withdraw the report on the Sent screen, which Kira shows once, right after you send. Withdrawing deletes the note and the screenshot from the bucket and closes the GitHub issue. The send code is the only key to your report, and Kira keeps no code once that screen closes. If a send is cancelled or times out, Kira asks once to withdraw it with its code. If that request fails, the stored copy stays until the 90-day rule deletes it. |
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

Withdrawing a Feedback Report closes the GitHub issue but doesn't delete it. It is then deleted as the next part says.

### Receipt Report

When Kira reads one of your Receipts wrongly, you can send the Kira team a report. You send it from "Report this reading", on How Kira read it and on What Kira read, or from "Report this photo", on a photo Kira can't read. Kira shows you the whole report before anything is sent. It is sent only when you tap Send. You can cancel until it is sent.

| Question | Answer |
|---|---|
| What is sent | A short label for the Receipt, made from its photo (never the file's name). The build number of Kira and the name of the OCR engine. The shop's id in Kira's Merchant Directory, when Kira knows it. What went wrong: the kind you pick, or Kira's own verdict on a photo it can't read. The one box you pointed at, as fractions of the photo, with what it is (the shop, the date, the time, the total, how you paid, or an item) and how sure Kira was. Whether the items add up. Whether the photo is attached. A send code that Kira makes goes with it. Never a receipt's words, prices or dates, or a card's digits. |
| The photo | The photo of the Receipt is sent only if you tick "Also send the photo". The box is off unless you tick it. What is sent is an upright PNG that Kira makes on your device from the photo it read, without the file's metadata. It is not the file you picked. It is your real receipt, card digits and all. Kira shows its size before you send. If you tick the box and then untick it, no photo is sent. |
| Why | So Noah can see where Kira read a receipt wrongly and fix how it reads that kind of receipt. |
| Where it goes | The same report Worker on Cloudflare as a Failed Import Report. It stores the report, and the photo if you ticked the box, in the same Cloudflare R2 bucket (a file store) under your send code. It also files a private GitHub issue that names the send code, says whether a photo is attached and says where it is stored. The report and the photo are not in the issue. |
| Where the bucket is | See Failed Import Report. |
| Who sees it | A report you choose to send is read by Noah and the agents working under his account. Cloudflare and GitHub handle it to deliver it. |
| How long it is kept | In the R2 bucket, the same rule as for a Failed Import Report deletes each object 90 days after it was written. The GitHub issue: see How long the GitHub issues are kept. |
| How to turn it off | Nothing is sent unless you tap Send, and the photo only if you tick its box. Nothing is queued or retried in the background. |
| How to ask for deletion | Withdraw the report on the Sent screen, which Kira shows once, right after you send. Withdrawing deletes the report and the photo from the bucket and closes the GitHub issue. The send code is the only key to your report, and Kira keeps no code once that screen closes. If a send is cancelled or times out, Kira asks once to withdraw it with its code. If that request fails, the stored copy stays until the 90-day rule deletes it. |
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

Withdrawing a Receipt Report closes the GitHub issue but doesn't delete it. It is then deleted as the next part says.

### How long the GitHub issues are kept

This is for the issues that Merchant Reports, Bank Layout Reports, Failed Import Reports, Feedback Reports and Receipt Reports leave on GitHub. These issues "will be deleted automatically after being addressed or by an automation that will delete them after 90 days of not being accessed." <!-- needs Noah: the deletion automation (#676) runs, and what "addressed" and "not accessed" mean -->
<!-- code: workers/merchant-report/src/index.ts (handleWithdraw) -->
<!-- code: docs/adr/0007-failed-import-reports.md -->

### Backup

A Backup is one `.kira` file that you make. It holds a copy of your database, your Statement PDFs and their layouts, your Receipt photos, your onboarding and update settings, which goals have celebrated, and a list of what is inside. It never holds your Wise token or your Nextcloud sign-in. Kira encrypts it with AES-256-GCM, using a key made from your passphrase with Argon2id.

| Question | Answer |
|---|---|
| What is sent | The encrypted `.kira` file. |
| Why | So you can keep a copy of your data and restore it on this or another device. |
| Where it goes | A file you save where you choose, using your device's save dialog, or your own Nextcloud server (see Nextcloud). On Android the save dialog may offer cloud folders. Where you save it is up to you, and that place's own rules apply. |
| Who sees it | Nobody at Kira. We never receive a Backup. Anyone who holds the file and your passphrase can open it. |
| How long it is kept | Where you keep it, until you delete it. |
| How to turn it off | A Backup is made only when you run it. There is no automatic Backup. |
| How to ask for deletion | Delete the file yourself. Kira holds no copy. |
<!-- code: kira_app/lib/backup/kira_file.dart (writeKiraFile) -->
<!-- code: kira_app/lib/backup/backup_io.dart (KiraBackup.create) -->
<!-- code: kira_app/lib/backup/backup_io.dart (KiraBackup.save) -->
<!-- code: kira_app/lib/backup/backup_io.dart (backupPrefKeys) -->
<!-- code: kira_app/lib/ui/widgets/backup_settings.dart -->
<!-- code: CONTEXT.md (Backup) -->

Export and Backup are also how you take your data out. An Export writes your Reconciled Statements to CSV or Excel. Statements in Needs Review are left out of an Export.
<!-- code: CONTEXT.md (Export) -->

### Nextcloud

You can send a Backup to your own Nextcloud server. You sign in through your own server in a browser, over HTTPS only. Kira keeps the server address, your login name and an app password in your device's secure storage. Kira doesn't send them to us.

| Question | Answer |
|---|---|
| What is sent | To your server: the sign-in, a small test file that Kira writes and deletes to check the connection, and each Backup file, in a folder called "Kira Backups" or the folder you choose. |
| Why | So you can keep Backups on your own server. |
| Where it goes | Your own Nextcloud server, at the address you gave. |
| Who sees it | Whoever runs that server. The Backup is encrypted with your passphrase. |
| How long it is kept | Until you delete it from your server. |
| How to turn it off | Nextcloud is off until you connect it. To stop, use Remove Nextcloud in Settings. That forgets the connection on your device. Backups already on your server stay there. |
| How to ask for deletion | Delete the files from your server. Kira holds no copy. |
<!-- code: kira_app/lib/backup/nextcloud.dart (Nextcloud.signIn) -->
<!-- code: kira_app/lib/backup/nextcloud.dart (SecureNextcloudStore) -->
<!-- code: kira_app/lib/backup/nextcloud.dart (Nextcloud.remove) -->
<!-- code: kira_app/lib/ui/widgets/backup_settings.dart (_remove) -->

### Connect Wise

Connect Wise reads your own Wise balances. It is off until you connect it, and some builds of Kira don't offer it. You sign in on wise.com in a browser. Then the sign-in code, your Wise token, your profile, your balances and your balance statements pass through Kira's Wise Worker on Cloudflare to Wise, and back. The Worker holds Kira's Wise client secret and stores nothing. On your device, Kira makes an Account for each Wise balance or jar, and Statements and Transactions from what it reads.
<!-- code: kira_app/lib/services/wise_browser_io.dart (openWiseBrowser) -->
<!-- code: kira_app/lib/services/wise_api.dart (WiseConfig) -->
<!-- code: kira_app/lib/services/wise_api.dart (SecureWiseTokenStore) -->
<!-- code: kira_app/lib/state/features.dart (Feature.wiseApi) -->
<!-- code: workers/wise-oauth/src/index.ts (PROXIED) -->
<!-- code: workers/wise-oauth/README.md -->
<!-- code: CONTEXT.md (Connect Wise) -->

| Question | Answer |
|---|---|
| What is sent | The sign-in code and your Wise token, to get and refresh access. Then requests for your profile, your balances and your balance statements. These are read-only. |
| Why | To read your own Wise balances into Kira. |
| Where it goes | Wise, through Kira's Wise Worker on Cloudflare. Wise handles your data under its own terms and privacy notice, which say where. |
| Who sees it | Wise, as your own provider. The Worker passes the requests on and stores nothing. |
| How long it is kept | Kira keeps your Wise tokens in your device's secure storage until you Disconnect or Wise ends the access. Wise keeps your account data under its own rules. |
| How to turn it off | Disconnect in Kira's Connect Wise settings. That forgets the tokens on your device. |
| How to ask for deletion | Disconnect, then remove Kira in your Wise settings. Wise has no way for an app to revoke itself, so only you can do that second step. Kira holds no copy of your Wise data apart from what it made on your device: the Accounts (with the Wise account number, currency and jar name), the Statements and the Transactions. |
<!-- code: kira_app/lib/services/wise_api.dart (WiseConfig, SecureWiseTokenStore) -->
<!-- code: kira_app/lib/ui/widgets/wise_connect_card.dart -->
<!-- code: CONTEXT.md (Connect Wise) -->

### Requests to our Workers, and Cloudflare's logs

Kira's report Worker and Wise Worker run on Cloudflare. Cloudflare receives every request to them, and its logs record each request. A request's address (its URL) is in that log. For Connect Wise, that address includes the numbers Wise gives your profile and balances. The Workers' own code doesn't log what you sent.

The report Worker also uses each request's internet address to limit how many reports one address can send, which is 5 a minute. It keeps one count of how many reports were filed that day, with no addresses or contents.

| Question | Answer |
|---|---|
| What Cloudflare receives | Each request to the report Worker or the Wise Worker, with the internet address it came from. |
| Why | To run the Workers, and to stop one address from flooding the report Worker. |
| Who sees it | Noah, in the Cloudflare account. Cloudflare, as the host. |
| How long it is kept | [Worker request log retention] <!-- needs Noah: how long the Cloudflare account keeps the Workers' request logs (Cloudflare's Workers Logs keep 3 days on the Free plan and 7 on Paid; which plan the account is on is not in the repo) --> |
| How to turn it off | Don't send a report and don't use Connect Wise. |
| How to ask for deletion | The logs are deleted when the retention period above ends. |
<!-- code: workers/merchant-report/src/index.ts (readJson) -->
<!-- code: workers/merchant-report/src/index.ts (DailyReportCounter) -->
<!-- code: workers/merchant-report/wrangler.jsonc (observability, ratelimits) -->
<!-- code: workers/wise-oauth/wrangler.jsonc (observability) -->
<!-- code: workers/wise-oauth/src/index.ts (PROXIED) -->

### Update checks

Kira checks for new versions of itself in every build except the Google Play build, which Google Play updates. The check starts without you tapping anything.

| Question | Answer |
|---|---|
| What is sent | A request for the list of releases, about every 30 minutes while Kira is open in front, and when you choose Check for updates. When you update, requests for the checksum file and the release file. Kira adds nothing about you to them. Like any request, they show your internet address to the host. In a browser, the page also asks the site that serves it whether there is a new version. |
| Why | So you can be told when a new version is ready. |
| Where it goes | A public Cloudflare R2 bucket (a file store) that holds Kira's releases. |
| Where the bucket is | [R2 bucket location] <!-- needs Noah: the country of the public release bucket kira-releases --> |
| Who sees it | Noah, in the Cloudflare account. Cloudflare, as the host. |
| How long it is kept | Nothing about you is kept by Kira. [Update bucket request logs] <!-- needs Noah: whether the public update bucket keeps any request logs, and for how long --> |
| How to turn it off | Settings › Tell me when an update is ready. Turning it off stops the automatic checks. Check for updates still sends a request when you choose it. The Google Play build has no update check. |
| How to ask for deletion | Kira sends no ID or personal detail with these requests, so there is nothing of yours for Kira to look up. |
<!-- code: kira_app/lib/update/update_checker.dart (kiraReleasesUrl) -->
<!-- code: kira_app/lib/update/update_controller.dart (autoCheckInterval) -->
<!-- code: kira_app/lib/update/update_controller.dart (createUpdateController) -->
<!-- code: kira_app/lib/update/release.dart (kPlayBuild) -->
<!-- code: kira_app/lib/update/update_downloader.dart (fetchChecksums) -->
<!-- code: kira_app/lib/update/update_downloader.dart (downloadVerified) -->
<!-- code: kira_app/lib/update/web_update_host_web.dart -->
<!-- code: kira_app/lib/ui/screens/settings_screen.dart ("Tell me when an update is ready") -->

### Links to other apps and sites

Some buttons open another app or site. Kira adds none of your data to them. They are the pages of Wise for signing in, your Nextcloud server's page (for signing in, and from the storage-full screen), Bank Negara Malaysia's terms of use for its datasets, and the HSBC Malaysia, OCBC Malaysia, TNG eWallet and Wise apps. If one of those apps isn't installed, Kira opens its Google Play page.
<!-- code: kira_app/lib/ui/screens/settings_screen.dart (_ExchangeRatesRow) -->
<!-- code: kira_app/lib/services/wise_browser_io.dart (openWiseBrowser) -->
<!-- code: kira_app/lib/backup/nextcloud.dart (Nextcloud.signIn) -->
<!-- code: kira_app/lib/ui/screens/statement_guides_screen.dart (kira/apps) -->
<!-- code: kira_app/android/app/src/main/kotlin/com/originalbyteme/kira_app/MainActivity.kt (open) -->

## What Kira can reach on your device

On Android, Kira holds these permissions (Android grants some of them without asking):

- Internet, for the flows above.
- Network state, which PostHog's library reads to tell whether you are on Wi-Fi or mobile data (see Usage Stats).
- Camera, to take Receipt photos.
- Storage, on Android 9 and older only: the camera library declares it, and Kira never asks for it.
- Notifications, to show the progress of an import and the monthly Statement reminder.
- Foreground service (data sync), to keep an import running while Kira is in the background.
- Vibrate, so a notification can vibrate your phone.
- Run at start-up, to set the monthly Statement reminder again after your phone restarts.
- Install packages, in builds other than the Google Play build, to hand a downloaded update to Android's installer.

Kira can also check whether the HSBC Malaysia, OCBC Malaysia, TNG eWallet and Wise apps are installed, so it can open them for you. Kira doesn't ask for permission to read your SMS messages.
<!-- code: kira_app/android/app/src/main/AndroidManifest.xml (uses-permission, queries) -->
<!-- code: kira_app/android/app/src/play/AndroidManifest.xml (REQUEST_INSTALL_PACKAGES removed) -->

## Android's own backup

Kira doesn't switch off Android's own backup. Android may copy Kira's data on your phone to your Google Account, and restore it on a new phone. That is Google's backup, not Kira's Backup. Kira doesn't send it, can't see it and can't delete it.
<!-- code: kira_app/android/app/src/main/AndroidManifest.xml (application) -->

Google's help page [Back up or restore data on your Android device](https://support.google.com/android/answer/2819582) says what its backup covers: "Apps and app data" are among them. It also says "Not all apps can back up or restore all settings and data."

To turn Android's backup off, the page says to tap Settings, then Google, then All services, then under "Backup and restore" tap Backup, and turn off "Backup by Google One". This switches backup off for the whole phone. The page doesn't offer a switch for Kira alone. It also says some of its steps work only on Android 9 and up.

## Desktop and web builds

On a computer, Kira keeps its database and your Exports in your Documents folder. A sync or backup service for that folder, such as OneDrive, may copy them to its own servers. Those copies follow that service's rules, not Kira's. To stop it, turn off syncing for the folder, or for those files, in that service.
<!-- code: kira_app/lib/db/database.dart (AppDatabase.open) -->
<!-- code: kira_app/lib/export/export_saver_io.dart (saveExport) -->

In a browser, Kira keeps your data in that browser's storage on your device. The web build has no Backup and no Usage Stats, and Exports download through the browser. A browser may fetch fallback fonts for characters the bundled fonts lack from fonts.gstatic.com, which is Google's. That shows Google the browser's internet address.
<!-- code: kira_app/lib/db/database.dart (AppDatabase.open) -->
<!-- code: kira_app/lib/backup/backup_web.dart -->
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsFor) -->
<!-- code: kira_app/web/flutter_bootstrap.js -->

## Who handles data and where

| Provider | Where | What for |
|---|---|---|
| PostHog | The United States (PostHog's US cloud) | Usage Stats, to improve Kira. |
| Cloudflare | Cloudflare, Inc. is a US company. Its Workers run on its network in many countries. Where its R2 buckets are is said under Failed Import Report and Update checks. | Runs Kira's report Worker and Wise Worker, stores Failed Import Reports, Feedback Reports and Receipt Reports, and hosts Kira's release files. |
| GitHub | GitHub says it stores and processes data in several places, including the United States. | Holds Merchant Reports, Bank Layout Reports, and Failed Import Report, Feedback Report and Receipt Report issues in a private repository, so what went wrong can be fixed. |
| Wise | Wise's own privacy notice says where. | Connect Wise, to read your own Wise balances. |
| Anthropic | The United States | Runs the language models that the agents reading reports work on. |

Each provider's own privacy notice applies to what it holds: [PostHog](https://posthog.com/privacy), [Cloudflare](https://www.cloudflare.com/privacypolicy/), [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement), [Wise](https://wise.com/gb/legal/privacy-notices).

Who sees reports: Noah and the agents working under his account, on a private GitHub repository. Merchant Reports, Bank Layout Reports and the issues for Failed Import Reports, Feedback Reports and Receipt Reports all go there.
<!-- code: workers/merchant-report/wrangler.jsonc (GITHUB_REPO) -->
<!-- code: workers/merchant-report/src/index.ts (github) -->
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsHost) -->
<!-- code: workers/wise-oauth/wrangler.jsonc (WISE_API) -->

## Why data may go outside Malaysia

Usage Stats go to PostHog in the United States. Reports go to Cloudflare and GitHub, which handle data in the United States and other countries. A report an agent reads goes to the provider of the language model that agent runs on, Anthropic in the United States. Your consent is the basis for sending them. The Usage Stats switch, and each report's Send, are that consent. The state of the Usage Stats switch, kept on your device, is the record.
<!-- code: kira_app/lib/services/usage_stats.dart (usageStatsKey) -->
<!-- code: kira_app/lib/state/app_store.dart (usageStatsOn) -->
<!-- needs Noah: the basis for Connect Wise's and the update check's requests, which pass through Cloudflare outside Malaysia; question 21 named only the Usage Stats switch and each report's Send -->

## Deleting, correcting and your other rights

How to ask for deletion is in each part above. In short:

- Failed Import Report, Feedback Report and Receipt Report: withdraw the report on the Sent screen, which Kira shows once, right after you send.
- Merchant Report and Bank Layout Report: email us (see Contact) with the shop or the bank you reported.
- Usage Stats: turn Usage Stats off, which stops new counts. Counts recorded but not yet sent still go to PostHog. Counts already sent stay linked to the device ID and are kept until the retention period ends (see Usage Stats).
- Wise: Disconnect in Kira, then remove Kira in your Wise settings.
- A Backup, an Export or a file on your own server: delete it yourself.

Kira has no sign-in today, so we have no account of yours to look up. We can find only what you tell us how to find, such as a send code, or the shop or the bank you reported.

You can ask us for access to your personal data, ask us to correct it, withdraw your consent, and ask for your data in a portable form. Export and Backup already give you your data yourself. Email us (see Contact). We reply within 21 days.

If a personal data breach happens, we notify as section 12B of the Personal Data Protection Act 2010 says.

No data protection officer is named until the threshold for one is reached.

## Children

Kira is for people aged 18 and over. If you are younger, use Kira with a parent or guardian.

## Changes

This policy has a version and a date at the top. A change ships with the app release that needs it, and that release's notes name it.

This policy covers the app as it is today. When Kira gains a new way to send data, this policy is updated in the same change, with a new version.

## Languages

This policy is also in Bahasa Malaysia: [Dasar privasi](privacy.ms.md). If the two differ, the English version prevails.

Our other documents are the [Terms of use](terms.md), the [Third-party notices](notices.md) and the [Security policy](security.md).

## Contact

For questions, requests and anything in this policy, email [privacy email] <!-- needs Noah: the privacy email -->.
