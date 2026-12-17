# Glossary

The names used in the Bonkers Lab, so everyone means the same thing. The dashboard shows the same list.

_Generated from `shared/glossary.ts` by `npm run glossary`. Edit that file, not this one._

## Structure

| Term | Meaning | Where |
| --- | --- | --- |
| **Bonkers Lab** | The whole collection: this repo, its dashboard and every site in it. |  |
| **Dashboard** | The home page at the root of the live site. It links to every site and shows this glossary. | `index.html, src/dashboard/` |
| **Site** | One self-contained bonkers project with its own page and its own look. Sites share nothing but the glossary. | `sites/<site-name>/` |
| **sites folder** | The folder that holds every site, one subfolder each. A new site goes here. | `sites/` |
| **shared folder** | Code used by more than one page. Right now that is only this glossary. | `shared/` |

## Site

| Term | Meaning | Where |
| --- | --- | --- |
| **Pocket Universe** | Site 1, full name Pocket Universe Ops Console. An enterprise admin dashboard for running a tiny universe with real (simplified) gravity, civilizations and change requests for the laws of physics. | `sites/pocket-universe/` |
| **Sole Mates** | Site 2. A dating app for lonely odd socks: swipe on generated socks, get paired, chat, and watch the Dryer take socks away. | `sites/sole-mates/` |

## Publishing

| Term | Meaning | Where |
| --- | --- | --- |
| **Repo** | imarfanc/bonkers-lab on GitHub, the home of the Bonkers Lab. It started out as pocket-universe-ops. | `https://github.com/imarfanc/bonkers-lab` |
| **Live site** | The published Bonkers Lab on GitHub Pages. The dashboard is at its root and each site is under /sites/. | `https://imarfanc.github.io/bonkers-lab/` |
| **Deploy workflow** | The GitHub Actions job that type-checks, builds and publishes the live site on every push to main. | `.github/workflows/deploy.yml` |

## Inside a site

| Term | Meaning | Where |
| --- | --- | --- |
| **Change request** | In Pocket Universe, how you change gravity, dark energy, the speed of time or cosmic friction. It goes through committee review and can be escalated to the Void. |  |
| **Pair potential** | In Sole Mates, the 0 to 100 score for how well your sock matches another, from color, pattern, length and holes. |  |
| **The Dryer** | In Sole Mates, the villain. It takes socks out of the deck now and then. |  |
