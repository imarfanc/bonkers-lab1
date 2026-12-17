// Plant Chat engine: the plants, their needs, their feelings, and what they text you about them.
// Pure TypeScript with no imports, so it can be run headless with node.

export type PlantId = 'fern' | 'cactus' | 'monstera' | 'basil' | 'lily' | 'pothos'
export type ChatId = 'group' | PlantId
export type Stat = 'water' | 'light' | 'food' | 'love'
export type Issue = 'thirsty' | 'soggy' | 'dark' | 'scorched' | 'hungry' | 'burnt' | 'lonely' | 'smothered'
export type Mood = 'thriving' | 'content' | 'meh' | 'sulking' | 'wilting'
export type TalkKind = 'compliment' | 'poetry' | 'music' | 'gossip'
export type CareAction =
  | { kind: 'water'; amount: number }
  | { kind: 'light'; value: number }
  | { kind: 'feed' }
  | { kind: 'talk'; talk: TalkKind }

type Lines = string[]

export interface PlantDef {
  id: PlantId
  name: string
  species: string
  emoji: string
  color: string
  handle: string
  bio: string
  ideal: Record<Stat, [number, number]>
  decay: { water: number; food: number; love: number } // per game hour
  weight: number // how much being off-target hurts
  voice: Partial<Record<Issue, Lines>> & { wilting: Lines; happy: Lines; generic: Lines }
  care: {
    water: Lines
    overwater: Lines
    feed: Lines
    overfeed: Lines
    lightGood: Lines
    lightBad: Lines
    talk: Record<TalkKind, Lines>
  }
  replies: [RegExp, Lines][]
  fallback: { good: Lines; bad: Lines }
  reacts: string[]
  banter: Lines
  concern: Lines // about {other}, who is not doing well
  overheard: Lines // when you gossip to someone else
}

export interface PlantState {
  water: number
  light: number
  food: number
  love: number
  health: number
  wasLow: boolean
  said: Partial<Record<string, number>> // game minute each kind of line was last sent
}

export interface World {
  minute: number
  plants: Record<PlantId, PlantState>
  nextBanter: number
  lastConcern: number
  recent: string[] // recently sent lines, so nobody repeats themselves too soon
}

export interface Outgoing {
  chat: ChatId
  from: PlantId
  text: string
}

export const SPOTS = [
  { value: 10, label: 'Dark corner', short: 'Corner' },
  { value: 35, label: 'Bookshelf', short: 'Shelf' },
  { value: 55, label: 'Kitchen table', short: 'Table' },
  { value: 80, label: 'Windowsill', short: 'Window' },
  { value: 100, label: 'Full sun (patio)', short: 'Sun' },
]

export const spotName = (light: number) => SPOTS.reduce((a, b) => (Math.abs(b.value - light) < Math.abs(a.value - light) ? b : a)).label

export const PLANTS: PlantDef[] = [
  {
    id: 'fern', name: 'Fernando', species: 'Boston fern', emoji: '🌿', color: '#15803d', handle: 'fernando.fronds',
    bio: 'Poet. Forest-floor native. Has strong opinions about humidity and none about anything else.',
    ideal: { water: [50, 88], light: [25, 60], food: [30, 75], love: [45, 100] },
    decay: { water: 3, food: 0.8, love: 2.5 }, weight: 1,
    voice: {
      thirsty: ['Water. I ask for so little. Mostly water. Daily. With a mist, ideally.', 'My fronds are crisping like forgotten toast. Not that you would notice.', 'If I go, tell the bookshelf it was the only one who understood me.'],
      soggy: ['I asked for moisture, not a lake. I am a fern, not a swamp.', 'My roots are doing the backstroke. Please advise.'],
      dark: ['It is so dark here I have started writing poems about the concept of "a lamp".'],
      scorched: ['I am a forest FLOOR plant. Why am I on the surface of the sun?', 'I am being sautéed. Slowly. Poetically.'],
      hungry: ['I am not saying I am hungry, but I keep looking at the compost bin with longing.'],
      burnt: ['That fertiliser was… a lot. I can taste colours.'],
      lonely: ['You have not said a word to me in hours. It is fine. I shall whisper to the dust.', 'Do you know what ferns do when ignored? We brown. Dramatically. At the tips.'],
      wilting: ['This is it. Tell my spores I loved them.', 'I have composed my final haiku. It is mostly the word "water".'],
      happy: ['Every frond is unfurling. I feel like a Victorian painting. Thank you. 🌿', 'I have never been this lush. Look at me. LOOK at me.'],
      generic: ['A frond is just a feeling with chlorophyll.'],
    },
    care: {
      water: ['Ahh. Rain on a forest floor. Well, a tap. Close enough.', 'Bliss. My fronds forgive you, mostly.'],
      overwater: ['Too much! I am drowning in your affection. And also in water.'],
      feed: ['Nutrients! I can feel a new frond coming. I shall call it Gloria.'],
      overfeed: ['Fertiliser overdose. I see the face of the Great Compost.'],
      lightGood: ['This light is soft and dappled. I am living in a watercolour.'],
      lightBad: ['This spot is wrong for me and I will be dramatic about it until it changes.'],
      talk: {
        compliment: ['You think I am beautiful? Say it again, slower.'],
        poetry: ['Was that… a sonnet? About moss? I am weeping (humidity up 2%).'],
        music: ['Smooth jazz. Yes. Every frond is swaying.'],
        gossip: ['Ooh, tell me more. I always knew the cactus was hiding something.'],
      },
    },
    replies: [
      [/water|drink|mist/i, ['Is that a promise or a threat?', 'Mist me like one of your French ferns.']],
      [/love|beautiful|pretty|gorgeous/i, ['Finally, someone sees me.']],
      [/sorry/i, ['I forgive you. Eventually. In a poem.']],
      [/cactus|reginald/i, ['Do not mention that prickly philistine in my presence.']],
      [/poem|poetry|haiku/i, ['Dry soil, empty hope / the human scrolls on their phone / I could be compost.']],
    ],
    fallback: {
      good: ['How delightful. Tell me more, but softly.', 'You speak and the room grows humid with meaning.'],
      bad: ['I cannot talk now. I am busy browning.', 'Words are lovely. Water is lovelier.'],
    },
    reacts: ['🌿', '😭', '✨'],
    banter: ['Haiku for the group: Monday, dry and grim / the human waters the cat / the cat did not ask', 'Does anyone else feel the radiator is judging us?', 'Monty, your leaf selfies are giving "main character" and I am not sure I consent.'],
    concern: ['{other} is looking like a tragedy in three acts. Someone intervene.', 'I sense a wilting in the force. It is {other}.'],
    overheard: ['Gossip is the poetry of the petty. Continue.', 'We can all hear you. The pots are very close together.'],
  },
  {
    id: 'cactus', name: 'Sir Reginald', species: 'Golden barrel cactus', emoji: '🌵', color: '#a16207', handle: 'sir.reginald.prickleton',
    bio: 'Desert gentleman. Needs nothing from anyone, and would like that in writing.',
    ideal: { water: [5, 32], light: [68, 100], food: [10, 45], love: [0, 38] },
    decay: { water: 0.7, food: 0.4, love: 1.2 }, weight: 1,
    voice: {
      soggy: ['I see you watered me. Again. I am a desert plant. I come from a place called "the desert".', 'Per my last message: no water. Kind regards, Reginald.'],
      thirsty: ['I hate to ask, but a single tablespoon would not go amiss. One. Tablespoon.'],
      dark: ['As a sun-dweller, I note I have been placed in what can only be described as a cupboard.'],
      hungry: ['A little feed, once a season, would be acceptable.'],
      burnt: ['Fertiliser? In this economy? I am prickling all over.'],
      smothered: ['Love is not a substitute for neglect. Please neglect me.', 'You have spoken to me several times today. I am a cactus, not a therapist.'],
      wilting: ['I am going soft. Literally. This is not a metaphor. Cacti should not be squishy.'],
      happy: ['I am thriving, which I attribute entirely to you ignoring me. Excellent work.', 'Status: upright, spiky, unbothered. Thank you for doing nothing.'],
      generic: ['Mm.'],
    },
    care: {
      water: ['Yes, fine. That was acceptable. Do not let it become a habit.'],
      overwater: ['Splendid. Another drink I explicitly did not request. 🙃', 'I have filed a complaint with the windowsill.'],
      feed: ['Adequate.'],
      overfeed: ['I asked for nothing and received chemistry.'],
      lightGood: ['Ah. Sunlight. The only friend I require.'],
      lightBad: ['Moved to the shade. Like a criminal.'],
      talk: {
        compliment: ['Flattery will get you nowhere. (Thank you.)'],
        poetry: ['No.'],
        music: ['I prefer silence. And spikes.'],
        gossip: ['I do not gossip. But go on. Hypothetically.'],
      },
    },
    replies: [
      [/water|drink/i, ['Absolutely not.', 'Read the room. The room is a desert.']],
      [/hug|cuddle/i, ['Try it. I dare you.']],
      [/sorry/i, ['Apology accepted, on condition that you stop talking to me.']],
      [/how are you|you ok|you okay/i, ['Spiky. Thank you for asking. Please do not ask again.']],
    ],
    fallback: { good: ['Noted.', 'Per my previous message.', 'Mm.'], bad: ['Can this wait? I am busy being a cactus.', 'I will respond in six to eight weeks.'] },
    reacts: ['🙃', '👎', '🌵'],
    banter: ['Reminder that I am the only one here who could survive the human going on holiday.', 'Fernando, please stop sending haiku to the group. Some of us are photosynthesising.', 'I would like it minuted that I have needed nothing since March.'],
    concern: ['I am not one to comment, but {other} appears to be dying. Carry on.', 'Not my business, but {other} is drooping. Unlike me.'],
    overheard: ['For the record, I heard that.', 'Charming. Truly.'],
  },
  {
    id: 'monstera', name: 'Monty', species: 'Monstera deliciosa', emoji: '🪴', color: '#059669', handle: 'monty.leaves',
    bio: 'Plant influencer. 3 new leaves this season. Every one a launch event.',
    ideal: { water: [40, 80], light: [45, 82], food: [35, 80], love: [60, 100] },
    decay: { water: 2, food: 0.9, love: 4 }, weight: 1,
    voice: {
      thirsty: ['Hydration is self-care, bestie. Mine is currently not being cared for. 💧'],
      soggy: ['Okay, that is a LOT of water. My aesthetic is "jungle", not "flood".'],
      dark: ['The lighting in here is giving basement. I literally cannot post like this.'],
      scorched: ['Sunburn is NOT on brand. I am going crispy and no filter can fix it.'],
      hungry: ['Low-key starving. High-key also starving.'],
      burnt: ['Who put protein powder in my soil??'],
      lonely: ['You have not liked a single leaf today. Do you even follow me?', 'Engagement is DOWN. That means you. You are the engagement.'],
      wilting: ['My fenestrations are drooping. This is a crisis. I am going live about it.'],
      happy: ['New leaf just dropped 🍃✨ Thank you for your support, I could not have done it without you (and the sun).'],
      generic: ['Like and subscribe 🍃'],
    },
    care: {
      water: ['Hydrated and glowing ✨'],
      overwater: ['Bestie, that was a flood.'],
      feed: ['Feeling SO nourished. Gains.'],
      overfeed: ['Too much feed. I am bloated. Do NOT post this.'],
      lightGood: ['Golden hour all day. Iconic.'],
      lightBad: ['Ugh, this corner has zero engagement.'],
      talk: {
        compliment: ['STOP. You are making my leaves split (in a good way).'],
        poetry: ['Can you say that again but as a caption?'],
        music: ['Is this trending? Adding it to my reel.'],
        gossip: ['Spill. I will absolutely be screenshotting this.'],
      },
    },
    replies: [
      [/photo|pic|selfie|post/i, ['Already posted three. Like them.']],
      [/love|beautiful|pretty|gorgeous/i, ['I know 😌 but thank you']],
      [/sorry/i, ['Apology accepted if you share my latest leaf.']],
      [/follow|like/i, ['Finally. A fan.']],
    ],
    fallback: { good: ['omg yes', 'This is content. Can I use this?'], bad: ['Not now, I am doing my skincare (leafcare).', 'Seen. Processing. Not responding yet, for mystery.'] },
    reacts: ['😍', '🔥', '📸'],
    banter: ['Selfie by the window 📸 #NoFilter #Fenestration', 'Can everyone like my new leaf? It is for the algorithm.', 'Collab idea: plants of the windowsill, a docuseries. Reginald, you would be the villain.'],
    concern: ['Not to be dramatic but {other} is NOT giving healthy rn 😬', '{other} please hydrate, your leaves are giving "abandoned".'],
    overheard: ['Screenshotting this conversation for the group 👀', 'Oh this is going in my story.'],
  },
  {
    id: 'basil', name: 'Basil', species: 'Sweet basil', emoji: '🌱', color: '#65a30d', handle: 'basil.not.pesto',
    bio: 'Herb. Nervous. Has heard the word "pesto" and has not been the same since.',
    ideal: { water: [55, 88], light: [55, 95], food: [35, 72], love: [40, 100] },
    decay: { water: 3.2, food: 0.9, love: 2 }, weight: 1.1,
    voice: {
      thirsty: ['Hi! Sorry! Not to bother you! But I am a little dry? Only if you have time! Sorry!', 'My leaves are drooping. Is that normal? Am I dying? Am I being made into pesto?'],
      soggy: ['I am too wet now. Sorry for complaining. Is it root rot? Do not look it up.'],
      dark: ['It is very dark. Is this… a cupboard? Is this where they keep the pasta??'],
      scorched: ['Too hot! Am I being cooked? Is this a recipe?? Who has the recipe???'],
      hungry: ['Could I maybe have some food? Small amount! Tiny! Sorry!'],
      burnt: ['Was that fertiliser or garlic? Please be honest. Please do not be honest.'],
      lonely: ['Are you mad at me? You have not said anything. Are you making pasta? Is it ME?'],
      wilting: ['If I do not make it, please do not make me into pesto. Plant me in a nice herb garden.'],
      happy: ['I feel SO good! I am growing! Wait, does growing mean harvest? Never mind, I feel good! 💚'],
      generic: ['Sorry!'],
    },
    care: {
      water: ['Oh thank you thank you thank you 💚'],
      overwater: ['That is a lot. That is fine! It is fine. Is it fine?'],
      feed: ['Yum! Not that I am food. I am not food. Thank you!'],
      overfeed: ['I feel weird and spicy.'],
      lightGood: ['Oh this is lovely. Very Mediterranean. Very not-in-a-sauce.'],
      lightBad: ['This spot makes me nervous.'],
      talk: {
        compliment: ['Really?? You mean it?? Not in a "you would look great with tomatoes" way?'],
        poetry: ['That was beautiful. Was it about pesto? It felt like it was building to pesto.'],
        music: ['Is this… Italian music? Why is it Italian music??'],
        gossip: ['Oh no, I do not want anyone to be upset! But also what did they do?'],
      },
    },
    replies: [
      [/pesto|pasta|sauce|pizza|caprese|tomato/i, ['WHY WOULD YOU SAY THAT', 'I am going to pretend I did not read that.']],
      [/prune|trim|cut|harvest|snip/i, ['Prune??? As in snip??? As in harvest???']],
      [/okay|\bok\b|fine/i, ['Are you sure? You would tell me?']],
      [/sorry/i, ['No, I am sorry! For being sorry! Sorry!']],
    ],
    fallback: { good: ['Okay! Great! Lovely! 💚', 'You are so nice to me. Suspiciously nice. No, normal nice. Thank you!'], bad: ['Sorry, I am too stressed to talk.', 'Can we talk later? I am busy worrying.'] },
    reacts: ['😰', '💚', '🙏'],
    banter: ['Does anyone know what "caprese" means? The human said it near me.', 'Group check-in! Is everyone okay? I am okay! Mostly! 💚', 'Reginald, sorry, is it okay if I lean near you? Sorry.'],
    concern: ['Is {other} okay?? {other} does not look okay!! Should I panic? I am panicking.'],
    overheard: ['Was that about me? Is it about me? Sorry.'],
  },
  {
    id: 'lily', name: 'Lil', species: 'Peace lily', emoji: '🌸', color: '#be185d', handle: 'lil.faints.daily',
    bio: 'Leading lady. Faints when thirsty, recovers instantly, never lets it go.',
    ideal: { water: [45, 85], light: [28, 62], food: [25, 70], love: [45, 100] },
    decay: { water: 3.4, food: 0.7, love: 2.8 }, weight: 1,
    voice: {
      thirsty: ['*faints dramatically onto the windowsill*', 'I am collapsing. Fully. Like a heroine in a costume drama.'],
      soggy: ['I am waterlogged and frankly disgraced.'],
      dark: ['Peace lilies TOLERATE low light, darling. Tolerate. Not enjoy.'],
      scorched: ['Darling, my leaves are scorching. I am a peace lily, not a rotisserie.'],
      hungry: ['A little feed would revive me enough to look fabulous.'],
      burnt: ['My leaf tips are going brown and I am blaming you publicly.'],
      lonely: ['Nobody has asked how I am in hours. I could have fainted. I DID faint. Twice.'],
      wilting: ['I am not fainting this time. This is real. Fetch the watering can and a priest.'],
      happy: ['I am upright, glossy and blooming. You may applaud. 🌸'],
      generic: ['Darling.'],
    },
    care: {
      water: ['*rises from the dead* I am back, darlings. Did anyone miss me?'],
      overwater: ['Too much, darling. I am a lily, not a lily pad.'],
      feed: ['Divine. I feel like a debutante.'],
      overfeed: ['I have been overfed and I simply must lie down.'],
      lightGood: ['Ah, gentle light. My best angle.'],
      lightBad: ['This lighting is a crime against petals.'],
      talk: {
        compliment: ['I know, darling, but do go on.'],
        poetry: ['Bravo. Encore. Not that one again, though.'],
        music: ['Is this a waltz? I shall faint gracefully to it.'],
        gossip: ['Oh, how delicious. I simply will not tell a soul. (I will tell Monty.)'],
      },
    },
    replies: [
      [/faint|drama|dramatic/i, ['I am not dramatic, I am expressive.']],
      [/water|drink/i, ['Yes please, darling, before I swoon.']],
      [/sorry/i, ['You are forgiven, in a sweeping gesture.']],
      [/bloom|flower/i, ['Yes, it is a bloom, and yes, it is for you. Mostly for me.']],
    ],
    fallback: { good: ['Darling, you are a delight.', 'Marvellous. Continue.'], bad: ['Not now, darling, I am mid-swoon.', 'I cannot speak. I am wilting artistically.'] },
    reacts: ['💅', '🌸', '😱'],
    banter: ['Fainted again. Nobody noticed. Fainting again.', 'Monty, darling, gorgeous leaf, but have you seen my bloom?', 'Can we talk about how Fernando is always the victim? I am the victim.'],
    concern: ['{other}, darling, you look positively wilted. I say this with love and an audience.'],
    overheard: ['Darling, we can hear everything. We are plants, not deaf.'],
  },
  {
    id: 'pothos', name: 'Pat', species: 'Golden pothos', emoji: '🍃', color: '#ca8a04', handle: 'pat',
    bio: 'Unkillable. Four metres long. Has never had a bad day, or noticed one.',
    ideal: { water: [12, 95], light: [12, 95], food: [8, 95], love: [5, 100] },
    decay: { water: 1.1, food: 0.4, love: 0.5 }, weight: 0.45,
    voice: {
      thirsty: ['all good 👍', 'bit dry lol 👍'],
      soggy: ['wet lol 👍'],
      dark: ['dark in here lol 👍'],
      scorched: ['toasty 👍'],
      hungry: ['snack? 👍'],
      burnt: ['spicy dirt 👍'],
      lonely: ['👍'],
      wilting: ['all good 👍 (help)', 'still all good 👍 (not all good)'],
      happy: ['vibes immaculate 🍃', 'grew another metre lol 👍'],
      generic: ['👍'],
    },
    care: {
      water: ['thanks 👍'],
      overwater: ['lol ok 👍 wet now'],
      feed: ['nice 👍'],
      overfeed: ['woah 👍'],
      lightGood: ['new spot 👍'],
      lightBad: ['new spot 👍'],
      talk: { compliment: ['😎'], poetry: ['👍👍'], music: ['banger 👍'], gossip: ['drama lol 👍'] },
    },
    replies: [
      [/how are you|you ok|you okay|how's it|hows it/i, ['growing 👍 (I am 4 metres long now)']],
      [/sorry/i, ['no worries 👍']],
    ],
    fallback: { good: ['👍', 'same', 'lol', 'for sure 👍'], bad: ['👍', 'all good 👍'] },
    reacts: ['👍', '😎'],
    banter: ['👍', 'grew another metre lol', 'anyone need a vine? got spare'],
    concern: ['{other} you good? 👍'],
    overheard: ['lol heard that 👍'],
  },
]

export const PLANT: Record<PlantId, PlantDef> = Object.fromEntries(PLANTS.map((p) => [p.id, p])) as Record<PlantId, PlantDef>

// ---------- Helpers ----------

export type Rand = () => number

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n))
export const pick = <T,>(items: T[], rand: Rand): T => items[Math.floor(rand() * items.length) % items.length]

export function clock(minute: number): string {
  const day = Math.floor(minute / 1440) + 1
  const m = Math.floor(minute % 1440)
  return `Day ${day} · ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export function timeOnly(minute: number): string {
  const m = Math.floor(minute % 1440)
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

const STAT_ISSUE: Record<Stat, [Issue, Issue]> = {
  water: ['thirsty', 'soggy'],
  light: ['dark', 'scorched'],
  food: ['hungry', 'burnt'],
  love: ['lonely', 'smothered'],
}

const STAT_WEIGHT: Record<Stat, number> = { water: 1.4, light: 0.9, food: 0.7, love: 0.6 }

export function issuesOf(def: PlantDef, st: PlantState): { issue: Issue; severity: number; stat: Stat }[] {
  const out: { issue: Issue; severity: number; stat: Stat }[] = []
  for (const stat of ['water', 'light', 'food', 'love'] as Stat[]) {
    const [lo, hi] = def.ideal[stat]
    const v = st[stat]
    if (v < lo) out.push({ issue: STAT_ISSUE[stat][0], severity: (lo - v) / Math.max(10, lo), stat })
    else if (v > hi) out.push({ issue: STAT_ISSUE[stat][1], severity: (v - hi) / Math.max(10, 100 - hi), stat })
  }
  return out.sort((a, b) => b.severity * STAT_WEIGHT[b.stat] - a.severity * STAT_WEIGHT[a.stat])
}

export function targetHealth(def: PlantDef, st: PlantState): number {
  let penalty = 0
  for (const stat of ['water', 'light', 'food', 'love'] as Stat[]) {
    const [lo, hi] = def.ideal[stat]
    const v = st[stat]
    const off = v < lo ? lo - v : v > hi ? v - hi : 0
    penalty += off * STAT_WEIGHT[stat]
  }
  return clamp(100 - penalty * 0.9 * def.weight)
}

export function moodOf(health: number): Mood {
  if (health >= 80) return 'thriving'
  if (health >= 60) return 'content'
  if (health >= 40) return 'meh'
  if (health >= 22) return 'sulking'
  return 'wilting'
}

export const MOOD_LABEL: Record<Mood, string> = {
  thriving: 'Thriving',
  content: 'Content',
  meh: 'Meh',
  sulking: 'Sulking',
  wilting: 'Wilting',
}

export function initialWorld(): World {
  const st = (water: number, light: number, food: number, love: number, health: number): PlantState => ({ water, light, food, love, health, wasLow: health < 70, said: {} })
  return {
    minute: 8 * 60,
    nextBanter: 8 * 60 + 40,
    lastConcern: -1000,
    recent: [],
    plants: {
      fern: st(62, 35, 50, 50, 82),
      cactus: st(64, 80, 30, 52, 58),
      monstera: st(58, 55, 55, 70, 84),
      basil: st(34, 80, 45, 55, 66),
      lily: st(52, 10, 40, 58, 68),
      pothos: st(40, 35, 40, 40, 95),
    },
  }
}

const fill = (line: string, other: string) => line.replace(/\{other\}/g, other)

/** Advances the world by some game minutes. Returns the new world and anything the plants decided to say. */
export function tick(world: World, minutes: number, rand: Rand = Math.random): { world: World; events: Outgoing[] } {
  const minute = world.minute + minutes
  const events: Outgoing[] = []
  const plants = { ...world.plants }
  const recent = [...world.recent]
  const fresh = (lines: Lines) => {
    const unused = lines.filter((l) => !recent.includes(l))
    const line = pick(unused.length ? unused : lines, rand)
    recent.push(line)
    if (recent.length > 14) recent.shift()
    return line
  }
  const hours = minutes / 60
  const ease = 1 - Math.exp(-minutes / 80)

  for (const def of PLANTS) {
    const prev = plants[def.id]
    const st: PlantState = {
      ...prev,
      said: { ...prev.said },
      water: clamp(prev.water - def.decay.water * hours),
      food: clamp(prev.food - def.decay.food * hours),
      love: clamp(prev.love - def.decay.love * hours),
    }
    st.health = clamp(st.health + (targetHealth(def, st) - st.health) * ease)
    const issues = issuesOf(def, st)
    const since = (key: string) => minute - (st.said[key] ?? -100000)

    if (st.health < 22 && since('wilting') >= 300 && rand() < 0.5) {
      events.push({ chat: def.id, from: def.id, text: fresh(def.voice.wilting) })
      st.said.wilting = minute
    } else if (issues.length) {
      const top = issues[0]
      const lines = def.voice[top.issue]
      if (lines && since(top.issue) >= 300 && since('any') >= 120 && rand() < 0.25 + Math.min(0.5, top.severity)) {
        events.push({ chat: def.id, from: def.id, text: fresh(lines) })
        st.said[top.issue] = minute
        st.said.any = minute
      }
    }
    if (st.health < 65) st.wasLow = true
    if (st.wasLow && st.health >= 80 && issues.length === 0) {
      events.push({ chat: def.id, from: def.id, text: fresh(def.voice.happy) })
      st.wasLow = false
      st.said.happy = minute
    } else if (st.health >= 90 && issues.length === 0 && since('happy') >= 900 && since('any') >= 240 && rand() < 0.03) {
      events.push({ chat: def.id, from: def.id, text: fresh(def.voice.happy) })
      st.said.happy = minute
      st.said.any = minute
    }
    plants[def.id] = st
  }

  let { nextBanter, lastConcern } = world
  if (minute >= nextBanter) {
    const awake = PLANTS.filter((p) => plants[p.id].health >= 22)
    if (awake.length) {
      const who = pick(awake, rand)
      events.push({ chat: 'group', from: who.id, text: fresh(who.banter) })
    }
    nextBanter = minute + 150 + rand() * 210
  }
  const struggling = PLANTS.filter((p) => plants[p.id].health < 40)
  if (struggling.length && minute - lastConcern >= 300) {
    const victim = pick(struggling, rand)
    const others = PLANTS.filter((p) => p.id !== victim.id && plants[p.id].health >= 40)
    if (others.length && rand() < 0.6) {
      const who = pick(others, rand)
      events.push({ chat: 'group', from: who.id, text: fill(fresh(who.concern), victim.name) })
      lastConcern = minute
    }
  }

  return { world: { minute, plants, nextBanter, lastConcern, recent }, events }
}

function setPlant(world: World, id: PlantId, st: PlantState): World {
  return { ...world, plants: { ...world.plants, [id]: st } }
}

/** Applies one care action. Returns the new world, the plant's reply and any knock-on messages for the group. */
export function care(world: World, id: PlantId, action: CareAction, rand: Rand = Math.random): { world: World; reply: string; note: string; group: Outgoing[] } {
  const def = PLANT[id]
  const prev = world.plants[id]
  const st: PlantState = { ...prev, said: { ...prev.said } }
  let reply = ''
  let note = ''
  const group: Outgoing[] = []
  switch (action.kind) {
    case 'water': {
      st.water = clamp(st.water + action.amount)
      note = action.amount >= 40 ? `🚿 You gave ${def.name} a big drink` : `💧 You watered ${def.name}`
      reply = pick(st.water > def.ideal.water[1] ? def.care.overwater : def.care.water, rand)
      break
    }
    case 'feed': {
      st.food = clamp(st.food + 32)
      note = `🧪 You fed ${def.name}`
      reply = pick(st.food > def.ideal.food[1] ? def.care.overfeed : def.care.feed, rand)
      break
    }
    case 'light': {
      st.light = clamp(action.value)
      note = `🪟 You moved ${def.name} to the ${spotName(action.value).toLowerCase()}`
      const [lo, hi] = def.ideal.light
      reply = pick(st.light >= lo && st.light <= hi ? def.care.lightGood : def.care.lightBad, rand)
      break
    }
    case 'talk': {
      const gain = action.talk === 'gossip' ? 12 : 18
      st.love = clamp(st.love + gain)
      const verb = { compliment: 'paid', poetry: 'read', music: 'played', gossip: 'gossiped with' }[action.talk]
      const what = { compliment: `${def.name} a compliment`, poetry: `${def.name} a poem`, music: `${def.name} some smooth jazz`, gossip: def.name }[action.talk]
      note = `🗣️ You ${verb} ${what}`
      reply = pick(def.care.talk[action.talk], rand)
      if (id === 'cactus' && st.love > def.ideal.love[1]) reply += ' Also, that is enough talking for this month.'
      if (action.talk === 'gossip') {
        const others = PLANTS.filter((p) => p.id !== id)
        const who = pick(others, rand)
        group.push({ chat: 'group', from: who.id, text: pick(who.overheard, rand) })
      }
      break
    }
  }
  st.health = clamp(st.health + (targetHealth(def, st) - st.health) * 0.25)
  return { world: setPlant(world, id, st), reply, note, group }
}

/** A small bump in attention, e.g. when you react to a plant's message. */
export function attend(world: World, id: PlantId, amount: number): World {
  const st = world.plants[id]
  return setPlant(world, id, { ...st, love: clamp(st.love + amount) })
}

/** Whether a plant is sulking hard enough to leave you on read. */
export function ignoresYou(def: PlantDef, st: PlantState, rand: Rand = Math.random): boolean {
  if (def.id === 'pothos') return false
  if (def.id === 'cactus') return st.love > def.ideal.love[1] + 10 && rand() < 0.5
  return (st.love < def.ideal.love[0] - 15 || st.health < 22) && rand() < 0.6
}

/** What a plant texts back to something you wrote, or null to leave you on read. */
export function replyTo(def: PlantDef, st: PlantState, text: string, rand: Rand = Math.random): string | null {
  if (ignoresYou(def, st, rand)) return null
  for (const [re, lines] of def.replies) if (re.test(text)) return pick(lines, rand)
  const issues = issuesOf(def, st)
  if (issues.length && rand() < 0.55) {
    const lines = def.voice[issues[0].issue]
    if (lines) return pick(lines, rand)
  }
  return pick(st.health >= 60 ? def.fallback.good : def.fallback.bad, rand)
}

/** Who answers a message in the group chat: anyone named, otherwise one or two plants who feel like it. */
export function groupResponders(text: string, world: World, rand: Rand = Math.random): PlantId[] {
  const named = PLANTS.filter((p) => new RegExp(`\\b(${p.name.split(' ').pop()}|${p.id})\\b`, 'i').test(text)).map((p) => p.id)
  if (/everyone|all of you|guys|team|plants/i.test(text)) return PLANTS.map((p) => p.id).filter((id) => world.plants[id].health >= 22 || rand() < 0.3)
  if (named.length) return named
  const pool = PLANTS.map((p) => p.id).sort(() => rand() - 0.5)
  return pool.slice(0, rand() < 0.4 ? 2 : 1)
}

export function parentRating(world: World): { score: number; title: string } {
  const score = Math.round(PLANTS.reduce((a, p) => a + world.plants[p.id].health, 0) / PLANTS.length)
  const title = score >= 85 ? 'Certified Green Thumb' : score >= 70 ? 'Responsible Plant Parent' : score >= 55 ? 'Chaotic Gardener' : score >= 40 ? 'Person Who Owns Plants' : 'Under Investigation by the Soil Board'
  return { score, title }
}
