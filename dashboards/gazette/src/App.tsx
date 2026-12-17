import { useEffect, useState, type CSSProperties } from 'react'
import { SITES, dashboardHref, siteHref, type SiteEntry } from '../../../shared/sites'
import DashboardSwitcher from '../../../shared/DashboardSwitcher'

const GLOSSARY_HREF = `${dashboardHref('dashboard', 'classic')}#glossary`

// ---------- the day's edition ----------

/** Days since 1970 in the reader's own time zone, so the edition turns over at their midnight. */
function dayNumber(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
}

function dayOfYear(d: Date): number {
  return dayNumber(d) - dayNumber(new Date(d.getFullYear(), 0, 1)) + 1
}

const pick = <T,>(list: readonly T[], n: number): T => list[((n % list.length) + list.length) % list.length]

function andList(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

const LEAD_HEADLINES = [
  (s: SiteEntry) => `${s.name} Sweeps the Lab; Experts Admit They "Did Not See This Coming"`,
  (s: SiteEntry) => `Crowds Queue Overnight for ${s.name}`,
  (s: SiteEntry) => `${s.name} Declared "Too Bonkers to Fail"`,
  (s: SiteEntry) => `Nation Asks: What Is ${s.name}, and Why Can't We Stop Clicking?`,
  (s: SiteEntry) => `${s.name} Shatters Record Nobody Was Keeping`,
  (s: SiteEntry) => `Inquiry Opens Into ${s.name}; Inquiry Gets Distracted by ${s.name}`,
  (s: SiteEntry) => `${s.name} Wins Award It Invented Itself`,
]

const HEADLINES = [
  (s: SiteEntry) => `${s.name} Opens to Public`,
  (s: SiteEntry) => `Council Votes 7–2 to Allow ${s.name}`,
  (s: SiteEntry) => `${s.name}: Is It Too Much?`,
  (s: SiteEntry) => `Scientists Call ${s.name} "Probably Fine"`,
  (s: SiteEntry) => `Locals Divided Over ${s.name}`,
  (s: SiteEntry) => `${s.name} Expands Opening Hours to "Always"`,
  (s: SiteEntry) => `Review: ${s.name} Is Exactly What It Says`,
  (s: SiteEntry) => `${s.name} Denies Everything`,
  (s: SiteEntry) => `Visitors Report Strange Joy at ${s.name}`,
]

const KICKERS = ['EXCLUSIVE', 'DEVELOPING', 'LAB AFFAIRS', 'CULTURE', 'CITY DESK', 'SCIENCE-ISH', 'OPINION', 'BUSINESS']

const QUOTES = [
  (s: SiteEntry) => `"We did not plan for this," said a spokesperson, who asked to be identified only as Site ${s.number}.`,
  (s: SiteEntry) => `"I went in for a minute and came out an hour later," one visitor told the Gazette, still holding a ${s.tags[0] ?? 'souvenir'}.`,
  () => `A rival publication called it "a lot." This newspaper agrees, and considers that a compliment.`,
  (s: SiteEntry) => `Its makers describe it, with a straight face, as "${s.tagline}." An expert added: "That is the whole point."`,
]

const WEATHER = [
  { sky: '☁️', text: 'Overcast with a 70% chance of nonsense. Light drizzle of semicolons by evening.', hi: '7 opinions', lo: '2 naps' },
  { sky: '☀️', text: 'Bright and absurd. Wear sunscreen and a sensible hat, or at least a hat.', hi: '12 ideas', lo: '1 regret' },
  { sky: '🌫️', text: 'Fog of war over the inbox. Visibility down to three tabs.', hi: '4 meetings', lo: '0 agendas' },
  { sky: '🌬️', text: 'Breezy. Loose socks advised to stay indoors.', hi: '9 gusts', lo: '3 umbrellas' },
  { sky: '⛈️', text: 'Thunderstorms of applause expected over the lab. Bring a towel.', hi: '11 cheers', lo: '1 boo' },
  { sky: '🌈', text: 'Mixed. Rain on one side of the street, cake on the other.', hi: '6 slices', lo: '0 crumbs left' },
]

const ADS = [
  { head: 'TIRED OF THINGS MAKING SENSE?', body: 'So were we. Visit the Bonkers Lab today. No appointment needed. No refunds possible.' },
  { head: 'FOR SALE', body: 'One slightly used Tuesday. Still has most of its afternoon. Offers.' },
  { head: 'LOST', body: 'Train of thought. Last seen heading west at speed. Reward: a different train of thought.' },
  { head: 'NOTICE', body: 'The rubber duck in Room 4 is not available for consultations after 6 p.m. Please respect its boundaries.' },
  { head: 'SITUATION VACANT', body: 'Professional napper, nights. Must supply own pillow. Snoring a plus.' },
]

const DESKS = ['Our Lab Correspondent', 'Our Night Editor', 'Staff Reporter', 'Our Man in the Margins', 'The Intern', 'Our Science-ish Editor', 'A Concerned Citizen']

function sentences(text: string): string[] {
  return text.match(/[^.!?]+[.!?]+/g)?.map((t) => t.trim()) ?? [text]
}

// ---------- pieces ----------

/** A halftone "photograph" made from a site's colors and emoji. */
function Photo({ s, big = false }: { s: SiteEntry; big?: boolean }) {
  return (
    <div
      className={`photo${big ? ' big' : ''}`}
      style={{ '--c0': s.colors[0], '--c1': s.colors[1] } as CSSProperties}
      role="img"
      aria-label={`Photograph of ${s.name}`}
    >
      <span>{s.emoji}</span>
    </div>
  )
}

function Story({ s, day }: { s: SiteEntry; day: number }) {
  const [first, ...more] = sentences(s.pitch)
  return (
    <article className="story">
      <div className="kicker">{pick(KICKERS, s.number + day)}</div>
      <h3><a href={siteHref('dashboard', s.slug)}>{pick(HEADLINES, s.number * 3 + day)(s)}</a></h3>
      <p className="dek">{s.tagline}</p>
      {s.number % 3 === 0 && <Photo s={s} />}
      <p className="byline">By {pick(DESKS, s.number + day * 2)}</p>
      <p>
        <span className="dateline">SITE {s.number}, THE LAB —</span> {first} {more.join(' ')}
      </p>
      <p>Witnesses at the scene reported {andList(s.tags)}.</p>
      <p className="jump">
        <a href={siteHref('dashboard', s.slug)}>Visit {s.name} {s.emoji} · Continued on page {s.number + 1}</a>
      </p>
    </article>
  )
}

// ---------- page ----------

export default function App() {
  const [today, setToday] = useState(() => new Date())

  // If the page stays open past midnight, print the next edition.
  useEffect(() => {
    const id = window.setInterval(() => {
      const d = new Date()
      setToday((prev) => (dayNumber(prev) === dayNumber(d) ? prev : d))
    }, 60_000)
    return () => window.clearInterval(id)
  }, [])

  const day = dayNumber(today)
  const n = SITES.length
  const lead = n > 0 ? SITES[day % n] : undefined
  const yesterday = n > 0 ? SITES[(day - 1 + n) % n] : undefined
  const others = SITES.filter((s) => s !== lead)
  const weather = pick(WEATHER, day)
  const dateText = today.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  const classified = (s: SiteEntry) => (s.tags.length > 0 ? pick(s.tags, day + s.number) : 'help')

  return (
    <div className="paper">
      <div className="sheet">
        <header className="masthead">
          <div className="ears">
            <div className="ear">
              <b>LATE LAB EDITION</b>
              <span>Est. by accident</span>
            </div>
            <h1 className="title">The Bonkers Gazette</h1>
            <div className="ear right">
              <b>{weather.sky} {weather.hi}</b>
              <a href={GLOSSARY_HREF}>Glossary of terms, p. {n + 2} →</a>
            </div>
          </div>
          <div className="dateline-bar">
            <span>Vol. {today.getFullYear() - 2025} · No. {dayOfYear(today)}</span>
            <span className="date">{dateText}</span>
            <span>Price: two breadcrumbs</span>
          </div>
        </header>

        {lead && (
          <section className="front">
            <article className="lead">
              <div className="kicker">TODAY'S TOP STORY · SITE {lead.number} OF {n}</div>
              <h2><a href={siteHref('dashboard', lead.slug)}>{pick(LEAD_HEADLINES, day)(lead)}</a></h2>
              <p className="dek big">{lead.tagline}. Full story below; reaction, analysis and a crossword nobody can solve inside.</p>
              <figure>
                <Photo s={lead} big />
                <figcaption>ABOVE: A visitor at {lead.name} yesterday, moments before it got weirder. Photograph: The Gazette.</figcaption>
              </figure>
              <div className="lead-body">
                <p className="byline">By {pick(DESKS, day)}</p>
                <p className="dropcap">
                  <span className="dateline">THE LAB —</span> {lead.pitch}
                </p>
                <p>{pick(QUOTES, day)(lead)}</p>
                <p>
                  Early visitors described {andList(lead.tags)}, and at least one described a feeling they could only call
                  "{lead.emoji}". The Gazette has asked {lead.name} for comment and received, in reply, more {lead.name}.
                </p>
                <p>{pick(QUOTES, day + 1)(lead)}</p>
                <p className="jump">
                  <a className="lead-cta" href={siteHref('dashboard', lead.slug)}>Read the full story: open {lead.name} →</a>
                </p>
              </div>
            </article>

            <aside className="rail">
              <div className="box weather">
                <h4>Weather</h4>
                <div className="weather-sky">{weather.sky}</div>
                <p>{weather.text}</p>
                <p className="hilo">High: {weather.hi} · Low: {weather.lo}</p>
              </div>

              <div className="box index">
                <h4>Inside today</h4>
                <ol>
                  {SITES.map((s) => (
                    <li key={s.slug}>
                      <a href={siteHref('dashboard', s.slug)}>
                        <span>{s.emoji} {s.name}</span>
                        <i />
                        <span>{s === lead ? 'A1' : `p. ${s.number + 1}`}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="box ad">
                <h4>{pick(ADS, day).head}</h4>
                <p>{pick(ADS, day).body}</p>
              </div>

              {yesterday && yesterday !== lead && (
                <div className="box corrections">
                  <h4>Corrections</h4>
                  <p>
                    Yesterday's edition described {yesterday.name} as "normal." It is, in fact, "{yesterday.tagline}." The Gazette
                    regrets the error.
                  </p>
                </div>
              )}
            </aside>
          </section>
        )}

        <div className="rule-double" />

        <section className="stories">
          {others.map((s, i) => (
            <div key={s.slug} className="story-wrap">
              <Story s={s} day={day} />
              {i === 2 && (
                <div className="box ad inline">
                  <h4>{pick(ADS, day + 2).head}</h4>
                  <p>{pick(ADS, day + 2).body}</p>
                </div>
              )}
            </div>
          ))}
        </section>

        <div className="rule-double" />

        <section className="classifieds">
          <h4>Classifieds</h4>
          <div className="classified-grid">
            {SITES.map((s) => (
              <p key={s.slug}>
                <b>{classified(s).toUpperCase()} WANTED.</b> Enthusiasm essential, experience optional. Apply within at{' '}
                <a href={siteHref('dashboard', s.slug)}>{s.name}</a>, Lab No. {s.number}.
              </p>
            ))}
            <p>
              <b>PERSONAL.</b> To whoever reads the whole paper: we see you, and we appreciate you. Now go and look up a word in
              the <a href={GLOSSARY_HREF}>Glossary</a>.
            </p>
          </div>
        </section>

        <footer className="colophon">
          Printed on recycled pixels by The Bonkers Lab. All the news that fits, and some that doesn't.
        </footer>
      </div>

      <DashboardSwitcher from="dashboard" current="gazette" />
    </div>
  )
}
