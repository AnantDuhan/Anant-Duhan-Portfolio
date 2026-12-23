# Anant Duhan, portfolio

A house in Bangalore at night, with its front wall cut away. Each room is something I built, and you can cut the power to all of it.

**Live:** [anantduhan.netlify.app](https://anantduhan.netlify.app/)

## What it does

| Part of the house | What you can do | What it stands for |
|---|---|---|
| Mains switch | Cut the power. The battery takes over in 1.1 seconds. Losing your Wi-Fi does the same. | Failover |
| Clock room | Watch a two-minute night. | A report I cut from 2 minutes to 13 seconds |
| Sorting room | Damage a parcel. It gets three tries, then the red bin. | A Kafka pipeline with retries and a dead-letter queue |
| Lobby | Pick a badge and see which rooms open. | Single sign-on with roles |
| MAISON | Press both buyers at once and see who got the last lamp. | Atomic stock holds |
| Kitchen | Push the lever for a real [toastcraft](https://www.npmjs.com/package/toastcraft) toast. | My notification library |

Four case studies go further, with diagrams: [MAISON](https://anantduhan.netlify.app/case-studies/maison), [toastcraft](https://anantduhan.netlify.app/case-studies/toastcraft), [Unified Desk](https://anantduhan.netlify.app/case-studies/unified-desk) and [FossLens](https://anantduhan.netlify.app/case-studies/fosslens).

## Run it

```bash
npm install
npm run dev        # the site, without /resume.pdf
npx netlify dev    # the site with /resume.pdf
npm run lint
npm run build
```

## Updating the resume

A new resume needs no commit and no deploy. `/resume.pdf` is served by `netlify/functions/resume/resume.mts`, which reads the PDF from Google Drive.

1. In Google Drive, right-click the resume and choose **File information → Manage versions**.
2. Click **Upload new version** and pick the new PDF.

The site shows it within five minutes. Upload a new *version*, not a new file, because the function finds the file by its ID. The file must stay shared as "Anyone with the link".

If Drive fails, visitors get the last copy that worked. To see which copy was served:

```bash
curl -sI https://anantduhan.netlify.app/resume.pdf | grep -i x-resume-source
```

## Changing the site

- **Text on the home page:** `index.html`.
- **Case studies:** `src/pages/`. To add one, create its page there, an HTML file in `case-studies/`, and an entry in `src/case-studies.tsx` and `vite.config.ts`.

```
index.html                  Home page
404.html                    Unknown addresses
case-studies/               One HTML file per case study
src/
├── house/                  The home page's code: TypeScript and canvas, no framework
│   ├── view.ts             Pictures, camera and light
│   ├── power.ts            Mains, battery and going offline
│   ├── night.ts            The two-minute night
│   ├── rooms/              One file per room
│   └── pictures/           Three renders of one 3D model: night, lamps and sunrise
├── pages/                  Case study text and diagrams, in React and Tailwind
└── components/case-study/  Their layout and diagram parts
netlify/functions/resume/   /resume.pdf, served from Google Drive
```

## How the lights work

The house is three renders of one 3D model: moonlight, the light that every lamp adds, and sunrise. `view.ts` draws the moonlit picture, then adds the lamp light back one room at a time at any brightness. That's how a single room can flicker, dim or go dark without a 3D engine.

---

© 2026 Anant Duhan
