# Paper2Ebook — Scan to Document

A fully client-side OCR tool that turns photographed or scanned pages into a clean, exportable document. No backend, no database, no server costs — everything runs in the browser.

**Live demo:** https://claude.ai/artifact/KmVZAJcgHqYu8TfYXJgev9

---

## Features

- **Capture pages** via device camera or drag-and-drop / file upload (JPG, PNG, WEBP)
- **Image preprocessing** — auto upscale, grayscale, contrast-stretch before OCR for better accuracy on blurry or low-light photos
- **OCR engine** — [Tesseract.js](https://tesseract.projectnaptha.com/) with support for English, Hindi, and Telugu
- **Confidence highlighting** — low-confidence words are underlined (amber = needs a look, coral = likely wrong), so you know exactly what to double-check
- **Smart paragraph reflow** — groups OCR word boxes into lines, lines into paragraphs, and reflows them as justified book-style text instead of raw scanner line-wraps
- **Inline editing** — click into any page and edit the extracted text directly
- **Find & replace** across all pages
- **Keyword extraction** — four algorithms to choose from: TF-IDF ("Core Topics"), RAKE ("Key Phrases"), TextRank ("Connected Ideas"), YAKE-like ("Quick Highlights")
- **Page management** — reorder, delete, blurry-page detection with a warning
- **Autosave** — extracted text is saved to `localStorage` between sessions (images are not persisted, to stay under storage limits)
- **Export formats** — `.txt`, `.md`, `.doc`, and `.pdf` (via [jsPDF](https://github.com/parallax/jsPDF))
- **Customization** — adjustable page margins and line spacing, applied live
- **Light/dark theme aware**, responsive layout, reduced-motion support

## Tech Stack

- Vanilla HTML / CSS / JavaScript — single self-contained file, no build step
- [Tesseract.js](https://cdn.jsdelivr.net/npm/tesseract.js@5) — OCR engine (CDN)
- [jsPDF](https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1) — PDF export (CDN)
- Google Fonts: Fredoka (UI) + Literata (book text)

## How to Use

1. Open `paper2ebook.html` in any modern browser (Chrome, Edge, Safari, Firefox).
2. Choose your OCR language from the dropdown.
3. Add pages by starting the camera or dragging/uploading images.
4. Wait for each page to process — review and edit low-confidence words as needed.
5. Use **Find & Replace** for quick global text fixes.
6. Click **Extract keywords** to see the four keyword views.
7. Download your document as `.txt`, `.md`, `.doc`, or `.pdf` from the bottom bar.

No installation, no server, no API keys required — it works entirely offline once the page and its CDN scripts have loaded once.

## Hosting

Since it's a single static HTML file, you can host it for free on:
- GitHub Pages
- Netlify / Vercel
- Any static file host

## Project Notes

- All processing (image cleanup, OCR, keyword extraction, PDF generation) happens **client-side in the browser** — nothing is uploaded anywhere, so there are no ongoing hosting/compute costs tied to usage.
- `localStorage` autosave only stores extracted **text**, not images, to avoid hitting browser storage limits.
- Designed to degrade gracefully: `prefers-reduced-motion` disables decorative animations.

## License / Credits

Built with Tesseract.js and jsPDF (both open source, loaded via CDN). Customize freely for personal or client use.