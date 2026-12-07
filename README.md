# Prakash P — Developer Portfolio

Interactive developer portfolio built with **HTML5 Canvas**, **CSS3**, and **Vanilla JavaScript (ES6+)**, deployed on **Vercel** at [portfolio-frames-transparent.vercel.app](https://portfolio-frames-transparent.vercel.app).

---

## Features

- **Transparent Scroll-Driven Canvas Animation:** Renders 240 alpha-keyed WebP frames (`frames-transparent/`) on a DPR-scaled HTML5 2D Canvas with LERP inertia interpolation.
- **Two-Phase Progressive Asset Loader:** Preloads evenly spaced keyframes concurrently first (`MAX_CONCURRENT = 12`), then streams intermediate frames and prioritizes frames near the active scroll position.
- **Responsive Mobile Drawer & Dark Editorial Layout:** Clean single-page navigation across Projects, Education & Skills, Work Process, and Contact.
- **Static Server & Vercel Edge Caching:** Includes `dev-server.js` with path-boundary checking and `vercel.json` immutable cache headers for WebP frames.

---

## Folder Structure

```text
.
├── .github/workflows/ci.yml              # CI running server tests and asset checks
├── assets/                               # Project preview images
├── frames-transparent/                   # 240 alpha-transparent WebP animation frames
├── tests/                                # Automated server & asset tests
├── convert_frames_to_transparent.py      # Offline Python chroma-keying pipeline
├── dev-server.js                         # Local static Node HTTP server
├── index.html                            # Portfolio markup & verified project links
├── script.js                             # Canvas scroll engine & UI interactivity
├── style.css                             # Dark theme & responsive layout styles
├── test_cdp.py                           # Local HTTP frame availability check script
└── vercel.json                           # Static routing & cache headers
```

---

## Local Development & Verification

1. Start the local server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

2. Run automated tests (verifies static HTTP serving, path traversal defense, `index.html`, and all 240 WebP frames):
   ```bash
   npm test
   ```

3. Optional offline frame regeneration (`convert_frames_to_transparent.py`) requires `pillow`, `numpy`, and `scipy` plus a local `ezgif-6691b0d7d5062ee0-jpg/` input folder.

---

## Contributing & License

- See [CONTRIBUTING.md](CONTRIBUTING.md).
- Licensed under the [MIT License](LICENSE).
