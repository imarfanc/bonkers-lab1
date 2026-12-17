// Writes GLOSSARY.md from shared/glossary.ts so the repo and the dashboard say the same thing.
// Run with: npm run glossary
import { writeFileSync } from 'node:fs'
import { GLOSSARY } from '../shared/glossary.ts'

const kinds = [...new Set(GLOSSARY.map((t) => t.kind))]
const lines = [
  '# Glossary',
  '',
  'The names used in the Bonkers Lab, so everyone means the same thing. The dashboard shows the same list.',
  '',
  '_Generated from `shared/glossary.ts` by `npm run glossary`. Edit that file, not this one._',
  '',
]
for (const kind of kinds) {
  lines.push(`## ${kind}`, '', '| Term | Meaning | Where |', '| --- | --- | --- |')
  for (const t of GLOSSARY.filter((g) => g.kind === kind)) {
    lines.push(`| **${t.term}** | ${t.meaning} | ${t.where ? '`' + t.where + '`' : ''} |`)
  }
  lines.push('')
}
writeFileSync(new URL('../GLOSSARY.md', import.meta.url), lines.join('\n'))
console.log(`GLOSSARY.md written with ${GLOSSARY.length} terms`)
