# TH Buddhist Year (BE/CE) (`th-buddhist-year`)

**Live App**: https://peterkuo.github.io/th-buddhist-year/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Thailand (`TH` region only) Buddhist Era (`พ.ศ.` = `ค.ศ. + 543`) bidirectional date converter, Thai National ID & passport expiry/age milestone checker, and Thai 12-month reference.

> **Disclaimer**: For local estimation and reference only — not official legal, immigration, tax, or government advice. Models Thailand's modern Buddhist Era solar calendar (`พ.ศ. = ค.ศ. + 543`, Jan 1 start since B.E. 2484 / 1941), Thai National ID Card Act B.E. 2554 (ages 7–70, 8-year validity, 60-day renewal window), Civil & Commercial Code §19 majority (age 20), and international 6-month passport validity checks.

## Features

- **Bidirectional BE ⇄ CE Date Converter**: Enter any date in Buddhist Era (`พ.ศ.`) or Common Era (`ค.ศ.`) to instantly view both years, leap-year status (`Feb 29`), official Thai full date, Thai/English weekday, and standard `DD/MM/YYYY` + ISO `YYYY-MM-DD` formats.
- **Thai ID / Passport Expiry & Age Checker**:
  - **Birth Date → Age & Milestones**: Exact calendar age, next birthday countdown, Thai National ID requirement status (under 7 / mandatory 7–70 / lifetime 70+), and 15+ / 18+ / 20+ (`บรรลุนิติภาวะ`) milestones.
  - **Expiry Date Check**: Checks remaining days against the international 6-month passport travel rule or the 60-day Thai National ID renewal window.
- **Thai 12-Month Reference (`ม.ค.–ธ.ค.`)**: Interactive table showing abbreviations, full Thai/English names, day counts, and suffix rules (`-คม` 31 days, `-ยน` 30 days, `-พันธ์` 28/29 days).
- **100% Local & Offline**: Preferences and inputs stay in browser `localStorage`. Zero external runtime CDN dependencies.
- **Languages**: Supports Thai (`th`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`TH`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/th-buddhist-year/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
