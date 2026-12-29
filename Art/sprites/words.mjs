// words.mjs (sprites): shouted words, countdown, bursts, the two event cards and the golden ticket. Drawings and rules: toon/words/. Everything is drawn only when it is wanted, so this list costs nothing to import.
//   word_<name>_<zh|en>   origin = middle of the letters   digit_1..3   same   burst_*   origin = middle of the free field   card_gold, card_tide   origin = middle, points: ropes and places   ticket_gold   origin = middle of the upper edge
import { WORDS, DIGITS } from '../toon/words/words.mjs';
import { BURSTS } from '../toon/words/bursts.mjs';
import { cardBurger, cardGold, cardTide, GOLD_CARD, TIDE_CARD, ticketGold } from '../toon/words/cards.mjs';
import { drop } from '../toon/words/bits.mjs';
const late = (make, o = {}) => { let q; const w = () => q ??= make(); return { draw: () => w().svg, get box() { return w().box; }, ...o }; };
const box = (w, h = w, x = 0, y = 0) => [x - w / 2, y - h / 2, w, h];
// Pixels per unit: a shouted word stands at 0.3 to 0.65 points per unit, so 1.5 is sharp on every screen; what lies on a card or fills half the window gets more.
const K = { missing: 1.7, golden: 1.7, tide: 1.7, burgerhead: 1.7, washed: [2, 1.6], time: 2, go: 2, win: 2, lose: 2, draw: 2 };
export const sprites = {
  ...Object.fromEntries(Object.entries(WORDS).flatMap(([n, w]) => ['zh', 'en'].filter(l => w[l]).map(l => [`word_${n}_${l}`, late(w[l], { k: K[n]?.[l === 'zh' ? 0 : 1] ?? K[n] ?? 1.5 })]))),
  ...Object.fromEntries([1, 2, 3].map(n => [`digit_${n}`, late(DIGITS[n])])),
  ...Object.fromEntries([[9, 0], [12, 0], [8, 0]].map(([r], i) => [`word_drop_${i}`, { draw: () => drop(0, 0, r * 1.4, [6, 0, -6][i], 2.1), box: box(70, 100) }])),
  burst_gold: { draw: BURSTS.burst_gold, box: box(700, 540), k: 1.5, points: { room: [0, 0, 0, 336] } },
  ...Object.fromEntries(['short', 'long'].flatMap(l => [0, 1].map(t => [`burst_warn_${l}_${t}`, { draw: BURSTS[`burst_warn_${l}_${t}`], box: box(660, 300), k: 1.6, points: { room: [0, 0, 0, l === 'long' ? 420 : 300] } }]))),
  burst_tide: { draw: BURSTS.burst_tide, box: box(700, 540, 0, -40), k: 1.5, points: { room: [0, 20, 0, 400] } }, burst_meh: { draw: BURSTS.burst_meh, box: box(520, 340), k: 1.5, points: { room: [0, 0, 0, 330] } },
  card_gold: { draw: cardGold, box: box(720, 320), k: 1.7, points: GOLD_CARD }, card_tide: { draw: cardTide, box: box(720, 360, 0, -10), k: 1.7, points: TIDE_CARD }, card_burger: { draw: cardBurger, box: box(320, 380, 0, -30), k: 1.7 },
};
