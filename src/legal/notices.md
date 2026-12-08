# Third-party notices

Version 1.0, 7 November 2026

## About this page

"We", "us" and "Noah" mean [developer name] <!-- needs Noah: his name as the policy prints it, the same as the Play listing's developer name -->, who makes Kira as an individual.

This page lists the material from other people that Kira bundles inside the app, where it comes from, and the licence or terms it comes with. It lists only what ships in the app. Material that Kira only links to is not here.

Kira's own code, name and mascot are not listed. All rights in them are reserved by Noah. The [terms of use](terms.md) say more. How Kira handles your data is in the [privacy policy](privacy.md).
<!-- code: kira_app/pubspec.yaml (flutter: assets, fonts) -->

## Indra OCR weights

- **What it is.** Two OCR model files, `indra_det.onnx` and `indra_rec.onnx`, from Datalab's Indra OCR, version 1.0.
- **What Kira uses it for.** Reading scanned Statement pages, on your device.
- **Where it comes from.** [datalab-to/indra-ocr on Hugging Face](https://huggingface.co/datalab-to/indra-ocr/tree/ed345c7f158eddbc7dee0c6a7269afb75a94f7e8), at commit `ed345c7f158eddbc7dee0c6a7269afb75a94f7e8`. Datalab is at [datalab.to](https://www.datalab.to/).
- **Licence.** [AI Pubs Open RAIL-M License (Modified)](https://huggingface.co/datalab-to/indra-ocr/blob/ed345c7f158eddbc7dee0c6a7269afb75a94f7e8/LICENSE), version 0.1. The licence has use restrictions. They are repeated in the [terms of use](terms.md), as the licence requires.
- **Changes.** Kira modifies `indra_rec.onnx`: it is limited to printable ASCII, with 32-bit integers at its edges. `indra_det.onnx` is not changed.

The full licence text ships inside the app, in Flutter's licence list under the name "Indra OCR".

Kira's code for PP-OCR, another OCR engine, is kept in the source. Its models are not bundled in any build, so nothing from them is listed here.
<!-- code: kira_app/lib/ui/widgets/update_dialogs.dart (registerIndraLicense, _indraLicense) -->
<!-- code: kira_app/tool/fetch_ocr_models.sh -->
<!-- code: kira_app/tool/prepare_indra_rec.dart -->
<!-- code: docs/adr/0008-indra-is-the-ocr-engine.md -->

## Noto Emoji

- **What it is.** Three emoji images: sparkles, bug and wrench.
- **What Kira uses it for.** Heading images in the release notes shown when an update is offered.
- **Where it comes from.** [googlefonts/noto-emoji](https://github.com/googlefonts/noto-emoji). Copyright 2013 Google LLC.
- **Licence.** [Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0). The licence text ships inside the app, in Flutter's licence list under the name "Noto Emoji".
<!-- code: kira_app/lib/ui/widgets/update_dialogs.dart (registerEmojiLicense, _emojiLicense, ReleaseNotesHeading) -->
<!-- code: kira_app/assets/emoji/ -->

## Fonts

**Inter**
- **What Kira uses it for.** Body text.
- **Where it comes from.** [rsms/inter](https://github.com/rsms/inter). Copyright 2020 The Inter Project Authors.
- **Licence.** [SIL Open Font License, Version 1.1](https://scripts.sil.org/OFL). The licence text ships in the app as `assets/fonts/Inter-OFL.txt`.

**Bricolage Grotesque**
- **What Kira uses it for.** Headings and display text.
- **Where it comes from.** [ateliertriay/bricolage](https://github.com/ateliertriay/bricolage). Copyright 2022 The Bricolage Grotesque Project Authors.
- **Licence.** [SIL Open Font License, Version 1.1](https://scripts.sil.org/OFL). The licence text ships in the app as `assets/fonts/BricolageGrotesque-OFL.txt`.
<!-- code: kira_app/pubspec.yaml (flutter: fonts) -->
<!-- code: kira_app/assets/fonts/Inter-OFL.txt -->
<!-- code: kira_app/assets/fonts/BricolageGrotesque-OFL.txt -->

## Bank Negara Malaysia exchange rates

- **What it is.** Bank Negara Malaysia's (BNM) middle exchange rates at the 12:00 session, for each trading day from 2020, in ringgit per unit of each currency BNM quotes.
- **What Kira uses it for.** Converting a Transaction in another currency to MYR when its Statement prints no rate.
- **Where it comes from.** BNM's public exchange-rate API at `api.bnm.gov.my`. The rates are fetched before a release and ship with it. The app does not fetch them.
- **Terms.** [Terms of Use for BNM Datasets](https://www.bnm.gov.my/terms-of-use-bnm-datasets). Source: Bank Negara Malaysia. Data and information are subject to Terms of Use for BNM Datasets. This does not mean BNM endorses Kira. Settings shows the same source line and links the same terms.
<!-- code: kira_app/assets/fx/bnm_rates.json -->
<!-- code: kira_app/tool/fetch_bnm_rates.py -->
<!-- code: kira_app/lib/ui/screens/settings_screen.dart (settings-bnm-attribution, _terms) -->

## Bank and shop logos

- **What it is.** Small logos of banks, wallets, shops and other organisations, one for many of the brands in the Merchant Directory.
- **What Kira uses it for.** Showing which bank or shop a row belongs to. Nothing else.
- **Whose they are.** Each logo and name is the trademark or property of its owner. Showing one does not mean the owner endorses Kira or has anything to do with it.
- **Where they come from.** Kira fetched each logo once, from the first of these that had a usable image: Google's favicon service for the brand's website, the icons the brand's own website declares, the logo on the brand's Wikidata entry, served by [Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Licensing), or, failing those, a smaller image from the favicon service again. Kira fitted each into a 128 by 128 pixel square, padded with transparent space. The app never fetches a logo.
- **Terms.** The owners' own brand and copyright terms. [Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Licensing) states the licence of each file it serves.
<!-- needs Noah: whether any logo needs its own credit or permission (a Wikimedia Commons file's licence, the terms of Google's favicon service) -->
<!-- code: kira_app/assets/merchants/logos/ -->
<!-- code: kira_app/tool/fetch_merchant_logos.py -->
<!-- code: kira_app/lib/ui/widgets/bank_logo.dart (BankLogo) -->
<!-- code: kira_app/lib/ui/widgets/merchant_token.dart -->

## Merchant Directory

- **What it is.** A list of Malaysian consumer brands with their names as printed on Statements, categories and identifiers. Kira compiled it.
- **What Kira uses it for.** Recognising a merchant on a Transaction and suggesting its Category.
- **Where it comes from.** It was built from the [name-suggestion-index](https://github.com/osmlab/name-suggestion-index), which lists common brand names for OpenStreetMap, and from Malaysian brand counts, then researched brand by brand. Each entry can carry a [Wikidata](https://www.wikidata.org/) id. Each entry's `sources` list names the pages its identifiers (for example company registration numbers and JomPAY biller codes) came from.
- **Licences.** The name-suggestion-index is under the [3-Clause BSD License](https://opensource.org/licenses/BSD-3-Clause). Wikidata's data is under [CC0](https://www.wikidata.org/wiki/Wikidata:Licensing).
<!-- needs Noah: whether the pages named in directory.json's sources, or OpenStreetMap for the names from the name-suggestion-index, ask for a credit here -->

The directory ships with each release. The app does not fetch it.
<!-- code: kira_app/assets/merchants/directory.json -->
<!-- code: docs/adr/0005-bundled-merchant-directory.md -->

## Toll plazas

- **What it is.** A list of Malaysian highways and their toll plazas, with each plaza's state.
- **What Kira uses it for.** Recognising a toll on a TNG eWallet Statement and naming the plaza.
- **Where it comes from.** The Malaysian Highway Authority (Lembaga Lebuhraya Malaysia, LLM): its [list of operating highways](https://www.llm.gov.my/awam/highway) and its toll calculator's plaza lists, retrieved on 3 November 2026. LLM prints no states, so each plaza's state comes from the junction lists on English Wikipedia and, for the East Coast Expressway Phase 2 plazas, from the concessionaire's toll calculator at [lpt2.com.my](https://www.lpt2.com.my/).
- **Terms.** English Wikipedia's text is under [CC BY-SA 4.0](https://en.wikipedia.org/wiki/Wikipedia:Text_of_the_Creative_Commons_Attribution-ShareAlike_4.0_International_License).
<!-- needs Noah: whether llm.gov.my or lpt2.com.my ask for a credit here; the repo records no terms -->
<!-- code: kira_app/assets/tolls/plazas.json -->

<!-- needs Noah: confirm the round flags (kira_app/assets/flags/), the toll lane picture (kira_app/assets/tolls/toll_lane.png) and the account look drawings (kira_app/assets/themes/) are Kira's own; the repo records no source. One that came from someone else gets an entry here. -->

## PDFium

- **What it is.** The PDF engine from the PDFium project, as compiled code. It ships in every build: as a native library on Android, iOS, macOS, Windows and Linux, and as `pdfium.wasm` in the web build.
- **What Kira uses it for.** Opening PDF Statements to read their text and draw their pages, on your device.
- **Where it comes from.** [PDFium](https://pdfium.googlesource.com/pdfium/), Copyright 2014 The PDFium Authors, release chromium/7811. The [pdfrx](https://pub.dev/packages/pdfrx) packages bundle it: on Android, Windows and Linux the binaries come from [bblanchon/pdfium-binaries](https://github.com/bblanchon/pdfium-binaries/releases), on iOS and macOS the XCFramework from [espresso3389/pdfium-xcframework](https://github.com/espresso3389/pdfium-xcframework/releases), and the web build uses the `pdfium.wasm` that pdfrx carries.
- **Licence.** [Apache License, Version 2.0](https://pdfium.googlesource.com/pdfium/+/refs/heads/main/LICENSE). PDFium's licence file also holds a BSD-style notice from The PDFium Authors. The pdfrx packages' own licence files cover only their wrappers (MIT), not PDFium.
<!-- code: kira_app/pubspec.yaml (pdfrx) -->
<!-- code: kira_app/tool/build_web_release.sh -->

## ONNX Runtime

- **What it is.** The engine that runs an OCR model, as compiled code. It ships in every build: as a native library on Android, iOS, macOS, Windows and Linux, and as WebAssembly files in the web build.
- **What Kira uses it for.** Running Indra on your device.
- **Where it comes from.** Microsoft's ONNX Runtime, mirrored at [AfroComputerMan/onnxruntime](https://github.com/AfroComputerMan/onnxruntime) since Microsoft's repository left GitHub. Copyright Microsoft Corporation. The [flutter_onnxruntime](https://pub.dev/packages/flutter_onnxruntime) package 1.8.2 brings it in: version 1.23.0 on Android (`com.microsoft.onnxruntime:onnxruntime-android`) and on iOS and macOS (`onnxruntime-objc`), version 1.22.0 on Windows and Linux (from Microsoft's NuGet package, through that mirror). The web build uses version 1.22.0 of onnxruntime-web.
- **Licence.** [MIT License](https://github.com/AfroComputerMan/onnxruntime/blob/main/LICENSE). The flutter_onnxruntime package's own licence file covers only its wrapper (MIT), not ONNX Runtime.
<!-- code: kira_app/pubspec.yaml (flutter_onnxruntime) -->
<!-- code: kira_app/tool/fetch_ocr_models.sh (ORT_VER, ORT_CDN, ONNX Runtime for desktop builds) -->
<!-- code: kira_app/tool/build_web_release.sh -->

## Open-source packages

Kira also bundles open-source Flutter and Dart packages. Their licences ship inside the app, in Flutter's licence list. For the packages that bring in native libraries (such as pdfrx and flutter_onnxruntime), the licence files in that list cover only the packages' own code, not the libraries. PDFium and ONNX Runtime are listed above with their licences.
<!-- code: kira_app/pubspec.yaml (dependencies) -->

## Contact

[privacy email] <!-- needs Noah: the privacy email -->
