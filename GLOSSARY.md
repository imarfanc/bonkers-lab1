# Glossary

The names used in the Bonkers Lab, so everyone means the same thing. The dashboard shows the same list.

_Generated from `shared/glossary.ts` by `npm run glossary`. Edit that file, not this one._

## Structure

| Term | Meaning | Where |
| --- | --- | --- |
| **Bonkers Lab** | The whole collection: this repo, its dashboards and every site in it. |  |
| **Dashboard** | A home page that links to every site. There are six versions; the Classic one is the main page. | `index.html, src/dashboard/, dashboards/` |
| **Dashboard switcher** | The dark bar at the bottom of every dashboard version that jumps between versions. | `shared/DashboardSwitcher.tsx` |
| **Site** | One self-contained bonkers project with its own page and its own look. Sites share nothing with each other. | `sites/<site-name>/` |
| **Site number** | Each site's place in the lab, from Site 1 (Pocket Universe) up. Handy for saying "change Site 7". |  |
| **sites folder** | The folder that holds every site, one subfolder each. A new site goes here. | `sites/` |
| **dashboards folder** | The folder that holds the five other dashboard versions, one subfolder each. | `dashboards/` |
| **shared folder** | Code used by more than one page: the site list, the dashboard switcher and this glossary. | `shared/` |
| **Site list** | The one list of every site and dashboard version. Every dashboard reads it, so a site added there shows up everywhere. | `shared/sites.ts` |

## Site

| Term | Meaning | Where |
| --- | --- | --- |
| **Pocket Universe** | Site 1: Pocket Universe Ops Console. A very serious enterprise dashboard for running a very small universe. Seed nebulae, approve changes to gravity, and handle complaints from civilizations. | `sites/pocket-universe/` |
| **Sole Mates** | Site 2: A dating app for odd socks. Swipe on generated socks, find your pair, chat about the dryer, and try not to get taken by the Dryer yourself. | `sites/sole-mates/` |
| **Toaster OS** | Site 3: The operating system for one toaster. Boot a desktop that runs on a toaster. Open windows, browse Crumb Explorer, tune the browning settings and try not to set off the smoke alarm. | `sites/toaster-os/` |
| **Pigeon Exchange** | Site 4: Futures trading for city pigeons. A trading terminal where the only assets are pigeons and breadcrumbs. Prices move on park gossip, and every trade is in imaginary seeds. | `sites/pigeon-exchange/` |
| **Kitchen Orchestra** | Site 5: A step sequencer of kitchen sounds. Compose loops with a pot, a kettle, a blender and a very tired fridge. Every sound is made live in your browser. | `sites/kitchen-orchestra/` |
| **Dragon HR** | Site 6: Self-service HR for dragons. Request hibernation leave, check your hoard retirement plan and file a complaint about a knight. Every form is reviewed by a dragon. | `sites/dragon-hr/` |
| **Moon Estate** | Site 7: Luxury property on the Moon. Browse crater-side homes on a map of the Moon, compare listings and work out a mortgage paid in cheese. | `sites/moon-estate/` |
| **Plant Chat** | Site 8: Your houseplants, in a group chat. Your houseplants text you about light, water and each other. Look after them well and the group chat gets nicer. | `sites/plant-chat/` |
| **Paradox Desk** | Site 9: Customer support for time travelers. Work the help desk for a time travel company. Close tickets about grandfather paradoxes before the timeline frays. | `sites/paradox-desk/` |
| **Form Bureau** | Site 10: The Ministry of Unnecessary Paperwork. Take a number, fill in Form 27-B in triplicate and collect enough stamps to be allowed to apply for a stamp. | `sites/form-bureau/` |
| **Cloud Sommelier** | Site 11: Tasting notes for clouds. A sommelier describes generated clouds as they drift past. Rate the vintage, swirl the sky and build your cellar. | `sites/cloud-sommelier/` |
| **Haunted Elevator** | Site 12: A lift that serves the afterlife. Run an elevator for ghosts who want odd floors. Deliver each passenger before the lights flicker out. | `sites/haunted-elevator/` |

## Dashboard version

| Term | Meaning | Where |
| --- | --- | --- |
| **Classic dashboard** | The main page: site cards and the full glossary. | `index.html, src/dashboard/` |
| **Arcade dashboard** | A neon arcade game select screen. Pick a site like a character. | `dashboards/arcade/` |
| **Terminal dashboard** | A command line. Type ls, open and help to get around. | `dashboards/terminal/` |
| **Subway dashboard** | A transit map where every site is a station. | `dashboards/subway/` |
| **Gazette dashboard** | A newspaper front page with a story for every site. | `dashboards/gazette/` |
| **Museum dashboard** | A gallery wall of framed posters, one per site. | `dashboards/museum/` |

## Publishing

| Term | Meaning | Where |
| --- | --- | --- |
| **Repo** | imarfanc/bonkers-lab1 on GitHub, the home of the Bonkers Lab. It started out as pocket-universe-ops and was later called bonkers-lab. | `https://github.com/imarfanc/bonkers-lab1` |
| **Live site** | The published Bonkers Lab on GitHub Pages. The Classic dashboard is at its root, sites are under /sites/ and the other dashboards under /dashboards/. | `https://imarfanc.github.io/bonkers-lab1/` |
| **Deploy workflow** | The GitHub Actions job that type-checks, builds and publishes the live site on every push to main. | `.github/workflows/deploy.yml` |

## Inside a site

| Term | Meaning | Where |
| --- | --- | --- |
| **Change request** | In Pocket Universe: How you change gravity, dark energy, the speed of time or cosmic friction. It goes through committee review and can be escalated to the Void. |  |
| **Pair potential** | In Sole Mates: The 0 to 100 score for how well your sock matches another, from color, pattern, length and holes. |  |
| **The Dryer** | In Sole Mates: The villain. It takes socks out of the deck now and then. |  |
| **Toaston** | In Toaster OS: The unit of doneness; golden toast is 58 to 78 toastons. |  |
| **Crumb Tray** | In Toaster OS: The toaster's storage drive; it holds 400 crumbs and is always nearly full. |  |
| **Bagel Mode** | In Toaster OS: A setting that toasts only the cut side, the way bagels prefer. |  |
| **Imaginary seeds** | In Pigeon Exchange: The pretend currency on the exchange; you start with 10,000 and none of it is real. |  |
| **COO-rcuit breaker** | In Pigeon Exchange: An automatic halt that stops trading in an asset for 15 ticks after it moves 16% or more within 10 ticks. |  |
| **Pigeon tax** | In Pigeon Exchange: The flat 1-seed fee charged on every trade. |  |
| **Stirs per minute** | In Kitchen Orchestra: The tempo, shown as stirs per minute instead of beats per minute. |  |
| **Raid the pantry** | In Kitchen Orchestra: The button that fills the grid with a random loop that still sounds like a loop. |  |
| **The pass** | In Kitchen Orchestra: The panel where you ring the bell to get the head chef's written review of your loop. |  |
| **Council's Desk** | In Dragon HR: The approvals page where each form goes through four stages and gets a dragon's ruling. |  |
| **Gold pieces** | In Dragon HR: The made-up currency of the hoard retirement plan; not real money. |  |
| **Form 9-D** | In Dragon HR: The form you would need to eat a knight; every request to eat one is denied. |  |
| **Standard wheel** | In Moon Estate: The price unit: one 20 kg wheel of cheddar, which the calculator converts into other cheeses. |  |
| **Far side** | In Moon Estate: The half of the Moon that never faces Earth, so listings there have no Earth view. |  |
| **Viewing phase** | In Moon Estate: The Moon phase you pick for a property viewing, which changes how much of the house is lit. |  |
| **Ideal band** | In Plant Chat: The striped range on each plant's meter where that need is just right; going under or over it hurts the plant. |  |
| **Left on read** | In Plant Chat: When a sulking plant reads your message and doesn't reply. |  |
| **Plant parent rating** | In Plant Chat: Your score from the plants' average health, from Certified Green Thumb down to Under Investigation. |  |
| **Timeline stability** | In Paradox Desk: The 0 to 100% meter that open tickets drain and solved tickets refill; at zero the shift ends. |  |
| **Backwards SLA** | In Paradox Desk: Each ticket's countdown, which runs anticlockwise and reads "until it was due". |  |
| **Tier ∞** | In Paradox Desk: Escalating a ticket to your future self, who either fixes it or sends it back as a "Re: Re:" ticket. |  |
| **Form 27-B** | In Form Bureau: The three-page application for permission to apply for a stamp, completed in triplicate. |  |
| **Window 4 (of 3)** | In Form Bureau: The counter where clerks reject your form for silly reasons until it is approved. |  |
| **OVERRULED stamp** | In Form Bureau: The only way to cancel a DENIED stamp on a copy. |  |
| **Pretension** | In Cloud Sommelier: A slider from Honest to Has a podcast that sets how flowery the tasting notes are. |  |
| **Cellar** | In Cloud Sommelier: Your gallery of saved clouds, each kept as a small painting with its notes and your rating. |  |
| **Drizzle risk** | In Cloud Sommelier: The chance a cloud rains on you, worked out from its density, flatness and height. |  |
| **Ectoplasm** | In Haunted Elevator: The score, earned for each ghost delivered, with more if they arrive with patience left. |  |
| **Bulbs** | In Haunted Elevator: Your five lives; each ghost who runs out of patience blows one. |  |
| **Possessed panel** | In Haunted Elevator: From shift 3, when a ghost fails, the floor buttons swap places for six seconds. |  |
