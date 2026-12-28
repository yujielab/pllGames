// Does the stand-in answer like the real SpriteKit? node facts.mjs <facts.txt from the simulator>
import { browser } from './drive.mjs'
import { readFileSync } from 'node:fs'
const b = await browser(), g = await b.open({ device: 'iphone' }); await g.step(); await g.page.evaluate(() => { game.log.length = 0 }); await g.command('facts'); await g.step()
const read = (t) => new Map([...t.matchAll(/FACT (.*?) = (.*)/g)].map((m) => [m[1].trim(), m[2].trim()])), mine = read((await g.page.evaluate(() => game.log.map((l) => l[1]).join('\n'))))
if (!process.argv[2]) console.log([...mine].map(([k, v]) => `${k} = ${v}`).join('\n')); else {
  const real = read(readFileSync(process.argv[2], 'utf8').replace(/\r/g, '')); let same = 0
  for (const [k, v] of real) { if (mine.get(k) === v) same++; else console.log(`${k}\n   phone:   ${v}\n   preview: ${mine.get(k)}`) }
  console.log(`${same} of ${real.size} facts are the same`)
}
await b.close()
