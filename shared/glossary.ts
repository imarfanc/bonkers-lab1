// The one list of names used in this repo. The dashboard shows it, and
// `npm run glossary` writes the same list to GLOSSARY.md.

export interface GlossaryTerm {
  term: string
  kind: 'Structure' | 'Site' | 'Publishing' | 'Inside a site'
  meaning: string
  where?: string
}

export const LIVE_URL = 'https://imarfanc.github.io/bonkers-lab/'
export const REPO_URL = 'https://github.com/imarfanc/bonkers-lab'

export const GLOSSARY: GlossaryTerm[] = [
  { term: 'Bonkers Lab', kind: 'Structure', meaning: 'The whole collection: this repo, its dashboard and every site in it.' },
  { term: 'Dashboard', kind: 'Structure', meaning: 'The home page at the root of the live site. It links to every site and shows this glossary.', where: 'index.html, src/dashboard/' },
  { term: 'Site', kind: 'Structure', meaning: 'One self-contained bonkers project with its own page and its own look. Sites share nothing but the glossary.', where: 'sites/<site-name>/' },
  { term: 'sites folder', kind: 'Structure', meaning: 'The folder that holds every site, one subfolder each. A new site goes here.', where: 'sites/' },
  { term: 'shared folder', kind: 'Structure', meaning: 'Code used by more than one page. Right now that is only this glossary.', where: 'shared/' },
  { term: 'Pocket Universe', kind: 'Site', meaning: 'Site 1, full name Pocket Universe Ops Console. An enterprise admin dashboard for running a tiny universe with real (simplified) gravity, civilizations and change requests for the laws of physics.', where: 'sites/pocket-universe/' },
  { term: 'Sole Mates', kind: 'Site', meaning: 'Site 2. A dating app for lonely odd socks: swipe on generated socks, get paired, chat, and watch the Dryer take socks away.', where: 'sites/sole-mates/' },
  { term: 'Repo', kind: 'Publishing', meaning: 'imarfanc/bonkers-lab on GitHub, the home of the Bonkers Lab. It started out as pocket-universe-ops.', where: REPO_URL },
  { term: 'Live site', kind: 'Publishing', meaning: 'The published Bonkers Lab on GitHub Pages. The dashboard is at its root and each site is under /sites/.', where: LIVE_URL },
  { term: 'Deploy workflow', kind: 'Publishing', meaning: 'The GitHub Actions job that type-checks, builds and publishes the live site on every push to main.', where: '.github/workflows/deploy.yml' },
  { term: 'Change request', kind: 'Inside a site', meaning: 'In Pocket Universe, how you change gravity, dark energy, the speed of time or cosmic friction. It goes through committee review and can be escalated to the Void.' },
  { term: 'Pair potential', kind: 'Inside a site', meaning: 'In Sole Mates, the 0 to 100 score for how well your sock matches another, from color, pattern, length and holes.' },
  { term: 'The Dryer', kind: 'Inside a site', meaning: 'In Sole Mates, the villain. It takes socks out of the deck now and then.' },
]
