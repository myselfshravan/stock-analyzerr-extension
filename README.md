# Stock Analyzerr: any Groww stock to a full AI equity report in one click

> **Open a stock on Groww. Click once. ChatGPT writes you a structured analyst breakdown: business model, strengths, red flags, financial health, valuation and long-term outlook.**

[![CI](https://github.com/myselfshravan/stock-analyzerr-extension/actions/workflows/ci.yml/badge.svg)](https://github.com/myselfshravan/stock-analyzerr-extension/actions/workflows/ci.yml)
![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-success)
![Zero dependencies](https://img.shields.io/badge/runtime_deps-0-brightgreen)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[![Watch the demo](https://img.shields.io/badge/WATCH_DEMO-Stock_Analyzerr_in_action-ff0000?style=for-the-badge&labelColor=000000&logo=play&logoColor=white)](https://cap.so/c/0d3rgyrbfpwvv6t)

---

## What it does

Stock Analyzerr is a Manifest V3 Chrome extension that turns any `groww.in/stocks/*` page into an AI research report. You don't copy anything and you don't paste anything.

1. It reads **40+ data points** straight off the live Groww page: price, day change, circuits, market cap, P/E, ROE, ROCE, EPS, debt-to-equity, 52-week range, shareholding pattern, pros and cons, every table, and the company profile.
2. It can also pull **quarterly and yearly Revenue, Profit and Net Worth charts** by stepping through Groww's chart tabs and reading the rendered bars.
3. It packs all of it into **compact YAML**, which uses fewer tokens than JSON (a test checks this), so more of the model's context goes to analysis.
4. It opens ChatGPT, **types the analyst prompt and the data into the composer itself, and presses send**. It can use a temporary chat so your history stays clean.

There are two ways to start it: the toolbar popup, or a floating button that appears on every Groww stock page.

## Why it's cool

- **No API key and no backend.** It uses the ChatGPT tab you're already logged into. Nothing runs on a server, so there's nothing to host and nothing to pay for.
- **No runtime dependencies.** It's plain JavaScript, HTML and CSS. The whole extension is under 200 KB.
- **It handles both SPAs.** A `MutationObserver` waits for ChatGPT's React composer to mount. It fires real input events so React registers the text, and it tries several fallback selectors to find the send button.
- **Many selectors per field.** When Groww renames a CSS class, extraction falls back to label-based lookups and keeps working.
- **Preview before you send.** A modal shows the exact YAML that will go to ChatGPT. You can copy it or send it on.
- **Private by design.** Your data stays in your browser until you click Analyze. There's no analytics and no tracking.

## How it works

```mermaid
flowchart LR
    A[groww.in/stocks/*] -->|click popup or floating button| B[background.js<br/>service worker]
    B -->|chrome.scripting.executeScript| C[dom-extractor.js<br/>40+ fields, optional charts]
    C -->|stock JSON| D[yaml.js<br/>compact YAML]
    D --> E{Preview modal}
    E -->|Copy| F[Clipboard]
    E -->|Analyze| G[chrome.storage.local]
    G --> H[chatgpt.com/?groww_analysis=true]
    H --> I[content-chatgpt.js<br/>waits for composer, fills prompt, sends]
    I --> J[Structured AI equity report]
```

| File | Role |
| --- | --- |
| `manifest.json` | MV3 config. Host access is limited to `groww.in/stocks/*` and `chatgpt.com`. |
| `background.js` | Service worker. Injects the extractor for the floating button and opens the ChatGPT tab. |
| `scripts/dom-extractor.js` | Reads stock data off the Groww page, with several selectors per field. |
| `scripts/yaml.js` | Shared JSON-to-YAML serializer used by the popup, the floating button and the ChatGPT script. |
| `scripts/fab-injector.js` | Floating button and preview modal on Groww pages. |
| `scripts/content-chatgpt.js` | Fills in the analyst prompt and submits it on chatgpt.com. |
| `popup/` | Toolbar popup with settings for auto-submit, temporary chat and financial charts. |

## Quickstart

```bash
git clone https://github.com/myselfshravan/stock-analyzerr-extension.git
```

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the cloned `stock-analyzerr-extension` folder.
3. Open a stock page, for example [groww.in/stocks/hindustan-aeronautics-ltd](https://groww.in/stocks/hindustan-aeronautics-ltd), and make sure you're logged into [chatgpt.com](https://chatgpt.com).
4. Click the purple floating button, or the toolbar icon, then **Analyze with ChatGPT**.

### Develop and test

```bash
npm install     # installs js-yaml, used only by the tests
npm run lint    # syntax-checks every extension script
npm test        # YAML round-trip and manifest integrity tests
```

CI runs the same three commands on every push and pull request.

## The analysis prompt

```
You are an AI equity analyst. Analyze the following Groww stock data and give a clear, deep and structured breakdown:
- Overall summary   - Business model   - Strengths   - Red flags
- Financial health  - Valuation tone   - Long-term outlook
```

To change it, edit `formatAnalysisPrompt()` in `scripts/content-chatgpt.js`.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Not a supported Groww stock page" | Open a stock detail URL (`https://groww.in/stocks/<name>`). |
| The prompt fills in but isn't sent | ChatGPT changed its UI. Click send yourself, or add a selector in `clickSendButton()`. |
| Some fields show `N/A` | Groww changed its markup. Update the selectors in `scripts/dom-extractor.js`. |
| After a code change, nothing happens | Reload the extension in `chrome://extensions`. |

## Tech stack

Chrome Extension Manifest V3, plain JavaScript, `chrome.scripting`, `chrome.storage`, `MutationObserver`, and the Clipboard API. Tests use Node's built-in `node:test`, with `js-yaml` to round-trip the YAML output. CI runs on GitHub Actions.

## Roadmap

- [ ] Custom prompts, set in the popup
- [ ] Analyze several stocks at once, or compare them side by side
- [ ] Choose the model: Claude, Gemini or ChatGPT
- [ ] Chrome Web Store release

## License

[MIT](LICENSE) © 2025 Shravan Revanna

Not investment advice. Stock Analyzerr helps with research. You make the decisions.
