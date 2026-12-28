// Copies rules.json into the Swift package: node rules/embed.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const text = readFileSync(new URL('rules.json', import.meta.url), 'utf8')
JSON.parse(text)
writeFileSync(new URL('../Game/Sources/CuvenCore/Rules.generated.swift', import.meta.url), `// Written by rules/embed.mjs from rules/rules.json. Do not edit.\nlet rulesText = #"""\n${text.trimEnd()}\n"""#\n`)
