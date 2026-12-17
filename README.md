# The Bonkers Lab 🧪

12 small, ridiculous web sites built with **React**, **TypeScript 7** and **Ant Design**.

**Live:** https://imarfanc.github.io/bonkers-lab1/

## Sites

| # | Site | What it is | Folder |
| --- | --- | --- | --- |
| 1 | 🌌 **Pocket Universe** | Pocket Universe Ops Console. A very serious enterprise dashboard for running a very small universe. Seed nebulae, approve changes to gravity, and handle complaints from civilizations. | `sites/pocket-universe/` |
| 2 | 🧦 **Sole Mates** | A dating app for odd socks. Swipe on generated socks, find your pair, chat about the dryer, and try not to get taken by the Dryer yourself. | `sites/sole-mates/` |
| 3 | 🍞 **Toaster OS** | The operating system for one toaster. Boot a desktop that runs on a toaster. Open windows, browse Crumb Explorer, tune the browning settings and try not to set off the smoke alarm. | `sites/toaster-os/` |
| 4 | 🐦 **Pigeon Exchange** | Futures trading for city pigeons. A trading terminal where the only assets are pigeons and breadcrumbs. Prices move on park gossip, and every trade is in imaginary seeds. | `sites/pigeon-exchange/` |
| 5 | 🥄 **Kitchen Orchestra** | A step sequencer of kitchen sounds. Compose loops with a pot, a kettle, a blender and a very tired fridge. Every sound is made live in your browser. | `sites/kitchen-orchestra/` |
| 6 | 🐉 **Dragon HR** | Self-service HR for dragons. Request hibernation leave, check your hoard retirement plan and file a complaint about a knight. Every form is reviewed by a dragon. | `sites/dragon-hr/` |
| 7 | 🌕 **Moon Estate** | Luxury property on the Moon. Browse crater-side homes on a map of the Moon, compare listings and work out a mortgage paid in cheese. | `sites/moon-estate/` |
| 8 | 🪴 **Plant Chat** | Your houseplants, in a group chat. Your houseplants text you about light, water and each other. Look after them well and the group chat gets nicer. | `sites/plant-chat/` |
| 9 | ⏳ **Paradox Desk** | Customer support for time travelers. Work the help desk for a time travel company. Close tickets about grandfather paradoxes before the timeline frays. | `sites/paradox-desk/` |
| 10 | 🗂️ **Form Bureau** | The Ministry of Unnecessary Paperwork. Take a number, fill in Form 27-B in triplicate and collect enough stamps to be allowed to apply for a stamp. | `sites/form-bureau/` |
| 11 | ☁️ **Cloud Sommelier** | Tasting notes for clouds. A sommelier describes generated clouds as they drift past. Rate the vintage, swirl the sky and build your cellar. | `sites/cloud-sommelier/` |
| 12 | 🛗 **Haunted Elevator** | A lift that serves the afterlife. Run an elevator for ghosts who want odd floors. Deliver each passenger before the lights flicker out. | `sites/haunted-elevator/` |

## Dashboard versions

Six home pages for the same sites. The bar at the bottom of each one switches between them.

| Version | What it is | Address |
| --- | --- | --- |
| **Classic** | The main page: site cards and the full glossary. | `/` |
| **Arcade** | A neon arcade game select screen. Pick a site like a character. | `/dashboards/arcade/` |
| **Terminal** | A command line. Type ls, open and help to get around. | `/dashboards/terminal/` |
| **Subway** | A transit map where every site is a station. | `/dashboards/subway/` |
| **Gazette** | A newspaper front page with a story for every site. | `/dashboards/gazette/` |
| **Museum** | A gallery wall of framed posters, one per site. | `/dashboards/museum/` |

The names used here are defined in [GLOSSARY.md](GLOSSARY.md).

## Layout

```
index.html, src/dashboard/   the Classic dashboard (the main page)
dashboards/<version>/        the five other dashboard versions
sites/<site-name>/           one folder per site, each with its own index.html and src/
shared/sites.ts              the site list and dashboard versions; every dashboard reads it
shared/DashboardSwitcher.tsx the bar that switches dashboard versions
shared/glossary.ts           the glossary (shown on the Classic dashboard, written to GLOSSARY.md)
scripts/glossary.ts          writes GLOSSARY.md: npm run glossary
.github/workflows/deploy.yml type-checks, builds and publishes to GitHub Pages on push to main
```

## Run locally

```bash
npm install
npm run dev                    # Classic dashboard at /, sites at /sites/<site-name>/
npm run typecheck              # TypeScript 7
npm run build
ONLY=<folder> npx vite build   # build the main page plus one site or dashboard
```

## Add a site

1. Make `sites/<new-site>/index.html` and `sites/<new-site>/src/`. The build finds it on its own.
2. Add an entry to `SITES` in `shared/sites.ts`. Every dashboard version picks it up.
3. Add its own words to `SITE_TERMS` in `shared/glossary.ts`, then run `npm run glossary`.

