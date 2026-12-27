# QuickText Float

**QuickText Float** is a browser extension that adds a movable floating panel of reusable text buttons to supported webpages. Click a text field, textarea, chat input, or supported editable area, then click one of your saved buttons to insert its text.

It is useful for greetings, standard replies, notices, signatures, templates, and other text you type repeatedly.

## Features

- **Floating overlay:** A compact panel stays visible over supported webpages.
- **Active field detection:** Remembers the editable field you last clicked or focused.
- **One-click insertion:** Inserts the saved text at the current cursor or replaces selected text.
- **Drag to move:** Move the panel by dragging its header. Its position is remembered.
- **Collapse and reopen:** Minimise the panel to a small **Q** button and reopen it when needed.
- **Custom text buttons:** Add, edit, duplicate, and delete as many snippets as you need. Practical limits depend on browser storage and device resources.
- **Personalisation:** Choose a label, saved text, and colour for each button.
- **Panel settings:** Adjust panel width, button size, and opacity.
- **Backup and restore:** Export all snippets and settings to JSON, then import the backup later.
- **Local storage:** Your snippets and preferences are stored in the browser using `chrome.storage.local`.

## Example buttons

| Label | Text inserted |
| --- | --- |
| SALAM | Assalamualaikum |
| TERIMA KASIH | Terima kasih atas makluman. |
| SEMAK | Mohon semak semula. |
| SIGNATURE | Your frequently used signature |

You can change these examples or create your own.

## Installation (Chrome and Microsoft Edge)

QuickText Float is currently distributed as an unpacked extension for Chromium-based browsers.

1. Open this repository: [zmd94/QuickText-Float](https://github.com/zmd94/QuickText-Float).
2. Click the green **Code** button, then select **Download ZIP**.
3. Extract the downloaded ZIP file to a folder on your computer. Keep that folder in a permanent location.
4. Open the extensions page:
   - Google Chrome: `chrome://extensions`
   - Microsoft Edge: `edge://extensions`
5. Turn on **Developer mode**.
6. Click **Load unpacked**.
7. Select the extracted `QuickText-Float-main` folder (or similarly named repository folder) — the folder that contains `manifest.json`.
8. Refresh webpages that were already open before installation.

## How to use QuickText Float

### Add a text button

1. Click the QuickText Float icon in your browser toolbar.
2. Choose **Buka tetapan butang** (Open button settings).
3. Click **Tambah butang** (Add button).
4. Enter a button label, the text to insert, and a colour.
5. Click **Simpan** (Save).

### Insert saved text

1. Open a webpage where you want to type.
2. Click inside the textbox, textarea, chat input, or supported editable area.
3. Click the relevant button in the floating QuickText Float panel.
4. The saved text is inserted at the active cursor. If text is selected, the selected text is replaced.

**Tip:** If nothing is inserted, click inside the target writing area again to make it active, then click the snippet button.

### Move or minimise the panel

- Drag the panel by its top header to move it.
- Click **−** to minimise it.
- Click the floating **Q** button to reopen it.

### Manage your buttons

Open the settings page to **Edit**, **Salin** (duplicate), or **Padam** (delete) a button.

### Back up or restore your snippets

In settings, click **Eksport JSON** to download a backup. To restore it, click **Import JSON** and select a previously exported QuickText Float backup file.

## Compatibility and limitations

QuickText Float is designed for **Google Chrome and Microsoft Edge**.

It supports standard text inputs, textareas, and many `contenteditable` editors. It cannot work on every webpage:

- Browser-protected pages such as `chrome://extensions`, browser stores, and some PDF viewers do not allow extensions to inject overlays.
- Some websites use custom editors, canvas-based input, closed shadow DOM, or embedded cross-origin frames. These may prevent the extension from detecting the writing area or inserting text.
- Web apps may change their editor implementation at any time. Compatibility can vary by website and app version.
- The extension runs in webpage frames where browser permissions allow it. An embedded editor may behave differently from the main page.
- There is no fixed snippet count in the extension, but browser storage and device performance impose practical limits.

## Permissions and privacy

QuickText Float uses:

- **Storage** — to save snippets and panel settings locally in the browser.
- **Website access (`<all_urls>`)** — to show the floating panel and detect the editable area on webpages.

The extension does not send your snippets or webpage text to a QuickText Float server. Your data stays in local browser extension storage unless you choose to export a backup. Exported JSON files are saved using your browser's normal download process.

## Project structure

- `manifest.json` — extension metadata, permissions, and configuration.
- `content.js` — floating panel, editable-field detection, and text insertion.
- `background.js` — extension service worker.
- `popup.html`, `popup.js` — toolbar popup.
- `options.html`, `options.css`, `options.js` — snippet and settings manager.

## Feedback and contributions

Found a bug or have an idea? Open an issue in this repository. Please include your browser name/version, the website or editor involved, and steps to reproduce the issue. Do not include passwords, private messages, or other sensitive page content.

---

**QuickText Float — save it once, insert it with one click.**
