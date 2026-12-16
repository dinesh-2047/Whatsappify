# Whatsappify

A free, client-side web application that turns exported WhatsApp `.zip` and `.txt` chat archives into an authentic WhatsApp conversation viewer with accurate, multi-page PDF and offline HTML export.

**Repository:** https://github.com/dinesh-2047/whatsappify

## Purpose

WhatsApp exports conversations as plain `.txt` logs paired with loose media files inside a `.zip` archive—which are difficult to read, search, or share cleanly. Whatsappify solves this without requiring an account, payment, or server upload:

- **100% local processing:** Archives are unpacked and parsed directly in browser memory. Messages, photos, and voice notes never leave the user's device.
- **Readable WhatsApp layout:** Reconstructs speech-tail bubbles, date separators, sender colors, inline media, and text formatting (`*bold*`, `_italic_`, `~strikethrough~`, `` `code` ``, links).
- **Accurate PDF archives:** Uses vector print rendering (`@media print` + `@page` sizing) with `break-inside: avoid` rules so bubbles, timestamps, emojis, and embedded images paginate cleanly across A4 or US Letter pages without canvas-height cutoffs.

## Key Features

- **iOS & Android export support:** Parses bracketed iOS (`[DD/MM/YY, HH:MM:SS]`) and dash-separated Android (`DD/MM/YY, HH:MM - `) formats, auto-detects `DMY`/`MDY`/`YMD` date orders, and strips hidden Unicode direction marks.
- **Inline media rendering:** Displays photos (with lightbox preview), `.webp` stickers, `.opus`/`.m4a`/`.ogg`/`.mp3` audio players, `.mp4` videos, and downloadable document cards directly from `.zip` exports.
- **Perspective & filtering:** Switch which participant appears on the right-hand outgoing side, search keywords with highlighting, and filter by sender or date range.
- **PDF & Offline HTML export:** Export the full chat or filtered range to A4 / US Letter PDF (`WhatsApp Classic`, `Ink-Saver White`, or `WhatsApp Dark`) or a self-contained offline `.html` file.
- **Large-chat performance:** Progressive chunk loading keeps long multi-year exports responsive.

## Tech Stack

- **Framework:** Next.js 16 (App Router, JavaScript)
- **UI:** React 19, `lucide-react`, custom CSS (`globals.css`)
- **Archive Unpacking:** `jszip`

## Local Development

Requires Node.js 18+ (tested on Node 22).

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build

```bash
npm run build
npm run start
```

## Project Structure

```text
src/
├── app/
│   ├── globals.css          # Design tokens, WhatsApp bubble themes, @media print rules
│   ├── layout.js            # Metadata, OpenGraph, fonts (Plus Jakarta Sans, JetBrains Mono)
│   ├── page.js              # Entry page + WebApplication, FAQPage, HowTo JSON-LD
│   ├── manifest.js          # Web app manifest
│   ├── opengraph-image.js   # Generated OG preview image
│   ├── robots.js            # Robots rules
│   └── sitemap.js           # XML sitemap
├── components/
│   ├── WhatsappifyApp.jsx   # Main app shell, state, filters, print orchestration
│   ├── UploadDropzone.jsx   # Drag-and-drop .zip/.txt uploader + sample loader
│   ├── ChatStudio.jsx       # Sidebar controls, progressive chat stream, lightbox
│   ├── ChatBubble.jsx       # Message, system, and media bubble renderer
│   ├── ExportPdfModal.jsx   # PDF & offline HTML export configuration modal
│   ├── PrintDocument.jsx    # Dedicated print-mode document layout
│   └── GuideAndFaq.jsx      # iOS/Android export guide and FAQ
└── lib/
    ├── whatsappParser.js    # Client-side .zip/.txt parser and media mapper
    ├── formatMessageText.js # XSS-safe WhatsApp text formatter and sender color hash
    ├── exportHtml.js        # Standalone offline HTML exporter
    ├── sampleChat.js        # Built-in sample conversation
    └── seoData.js           # Shared FAQ data
```

