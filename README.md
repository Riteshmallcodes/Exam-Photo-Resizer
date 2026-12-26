# Photo Size Fixer

**Live tool:** https://riteshmallcodes.github.io/Exam-Photo-Resizer/

![Exam Photo Resizer screenshot](screenshot.png)

Resize and compress your **photograph, signature, thumb impression and handwritten declaration** to the exact KB size required by Indian government exam application forms — SSC, RRB, IBPS, SBI, NEET, JEE, CUET and UPSC.

Every year, lakhs of candidates get stuck at the upload step: *"File size should be between 10 KB and 20 KB."* This tool fixes that in three clicks.

## Features

- **Exam presets** with sizes taken from the official notifications (latest cycles, December 2026)
- **Exact KB targeting** — the output lands near the middle of the allowed range, safely away from both limits, including tricky *minimum* sizes like the RRB signature (30–49 KB)
- **Centre-crop to the required shape** — no stretched faces or squashed signatures
- **Correct file names** where the portal demands them (UPSC: `photo.jpg`, `signature.jpg`)
- **Custom size mode** for any other form — enter your own KB range and dimensions
- **100% private** — everything runs in your browser with the Canvas API. Your photo is never uploaded to a server
- **React + Vite** — small component-based codebase, logic separated into pure, unit-tested functions
- **Mobile friendly** — responsive layout, drag-and-drop or tap to upload

## Presets

| Examination | Document | File size | Dimensions | Source |
|---|---|---|---|---|
| SSC (CGL/CHSL/GD/MTS) | Signature | 10–20 KB | 709 × 236 px | SSC CGL 2026 notice, para 9.6 |
| SSC | Photograph (if asked) | 20–50 KB | 413 × 531 px | Live photo in form, para 9.4 |
| RRB Railways | Signature | 30–49 KB | 700 × 400 px | RRB CEN 06/2026 & 01/2026, para 14.5 |
| IBPS PO/Clerk | Photograph | 20–50 KB | 200 × 230 px | IBPS PO/MT-XVI notification |
| IBPS PO/Clerk | Signature | 10–20 KB | 420 × 180 px* | IBPS PO/MT-XVI notification |
| IBPS PO/Clerk | Thumb impression | 20–50 KB | 240 × 240 px | IBPS PO/MT-XVI notification |
| IBPS PO/Clerk | Declaration | 50–100 KB | 800 × 400 px | IBPS PO/MT-XVI notification |
| SBI PO/Clerk | Photo / Signature / Thumb / Declaration | Same as IBPS | Same as IBPS | SBI PO advertisement CRPD/PO/2026-27/09 |
| NEET (UG) | Photograph | 10–200 KB | 413 × 531 px | NEET (UG) 2026 Information Bulletin |
| NEET (UG) | Signature | 10–100 KB | 600 × 200 px | NEET (UG) 2026 Information Bulletin |
| NEET (UG) | Fingers & thumb impressions | 50–200 KB | 1200 × 800 px | NEET (UG) 2026 Information Bulletin |
| JEE (Main) | Photograph | 10–200 KB | 413 × 531 px | JEE (Main) 2027 Information Bulletin |
| JEE (Main) | Signature | 10–100 KB | 413 × 177 px | JEE (Main) 2027 Information Bulletin |
| CUET (UG/PG) | Photograph | 10–200 KB | 413 × 531 px | CUET Information Bulletin |
| CUET (UG/PG) | Signature | 10–50 KB | 600 × 200 px | CUET Information Bulletin |
| UPSC | Photograph (`photo.jpg`) | 20–200 KB | 413 × 531 px | UPSC CSE 2026 notice |
| UPSC | Signature ×3 (`signature.jpg`) | 20–100 KB | 400 × 500 px | UPSC CSE 2026 notice, Note 3 |

\* The IBPS/SBI notice *prefers* 140 × 60 px for the signature. A clean signature at that size cannot reach the 10 KB minimum, so the tool outputs the same shape at 3× (420 × 180 px).

> Rules change with every notification. Always match the size printed in your own exam notice before submitting.

## How it works

1. The image is centre-cropped to the target aspect ratio and drawn on a white background at the target pixel size.
2. JPEG quality is binary-searched (9 iterations) so the file size lands near the middle of the allowed KB window.
3. If a plain signature still cannot reach the minimum KB, the canvas is enlarged step by step (same shape) until it does. If quality alone cannot meet a maximum, the canvas shrinks instead.

## Run it

```bash
npm install
npm run dev      # local development server
npm run build    # production build in dist/
npm test         # unit tests for the resizing logic (Node)
```

To host it free on GitHub Pages: run `npm run build` and publish the
`dist/` folder (the build uses relative asset paths, so it works from a
project sub-path).

## Project structure

```
src/
  App.jsx                  state and page composition
  components/              Header, PresetSelector, UploadBox,
                           ResultPanel, PresetTable, Instructions, ...
  lib/presets.js           exam data (sizes, dimensions, sources)
  lib/imageFixer.js        pure resizing logic + thin canvas layer
  styles.css               government-portal-inspired design
test/
  imageFixer.test.mjs      Node tests for the core logic
```

## Tech

- React 18 + Vite
- HTML5 Canvas API for cropping, resizing and JPEG encoding
- No image libraries — the KB-targeting logic is hand-written and tested

## Privacy

Your images never leave your device. There is no server, no upload, no tracking.

---

Built by [Ritesh Kumar Mall](https://github.com/Riteshmallcodes) — small tools that solve real problems.
