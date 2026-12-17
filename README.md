# The Bonkers Lab 🧪

Small, ridiculous web sites built with **React**, **TypeScript 7** and **Ant Design**.

**Live:** https://imarfanc.github.io/bonkers-lab/

| Site | What it is | Folder |
| --- | --- | --- |
| **Pocket Universe** | A very serious enterprise dashboard for running a very small universe: a gravity simulation, civilizations that file complaints, and change requests for the laws of physics. | `sites/pocket-universe/` |
| **Sole Mates** | A dating app for lonely odd socks: swipe on generated socks, get paired, chat, and watch out for the Dryer. | `sites/sole-mates/` |

The **dashboard** at the root of the live site links to every site and shows the glossary. The names used here are defined in [GLOSSARY.md](GLOSSARY.md).

## Layout

```
index.html, src/dashboard/   the dashboard
sites/<site-name>/           one folder per site, each with its own index.html and src/
shared/glossary.ts           the glossary (shown on the dashboard, written to GLOSSARY.md)
scripts/glossary.ts          writes GLOSSARY.md: npm run glossary
.github/workflows/deploy.yml type-checks, builds and publishes to GitHub Pages on push to main
```

## Run locally

```bash
npm install
npm run dev        # dashboard at /, sites at /sites/<site-name>/
npm run typecheck  # TypeScript 7
npm run build
```

## Add a site

1. Make `sites/<new-site>/index.html` and `sites/<new-site>/src/`.
2. Add it to `build.rolldownOptions.input` in `vite.config.ts`.
3. Add a card to `SITES` in `src/dashboard/Dashboard.tsx` and a term to `shared/glossary.ts`, then run `npm run glossary`.
