# DoctorNoon coming soon

A single-page countdown with falling-sand digit transitions. Built with vanilla HTML, CSS, and JavaScript, with no runtime dependencies or external assets.

The shared countdown starts at **9 December 2026, 17:21:32 IST** and ends at **10 December 2026, 17:21:32 IST**. The fixed timestamps live in `public/countdown.js`. Reloading, reopening, or redeploying does not restart it. It stops at `00:00:00`; it does not automatically publish the future demo.

## Local development

Run `npm run dev`, then open `http://127.0.0.1:4173`. This uses Python 3's static server.

Run `npm test` to check deadline arithmetic and `npm run build` to copy the static site into `dist/`.

## Deployment

Vercel serves `dist/` using the included `vercel.json`. The production branch is `main` in `shonkuweb/doctornoon-coming-soon`.

Animations pause in background tabs and honor reduced-motion preferences. The text remains available if canvas rendering is unavailable. No cookies, analytics, third-party fonts, or storage are used.
