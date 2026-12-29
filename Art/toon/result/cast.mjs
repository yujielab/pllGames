// The four character animations of the result screen in the size of the 1536 frame, for sprites/cuven.mjs and sprites/keel.mjs.
//   winner(who, f)   dance on the pier, f 0..3, faces right, origin = ground between the feet, with its contact shadow
//   loser(who, f)    dripping, f 0..1, faces left, without a seat, origin = middle of the seat
import { soft, g } from './toon.mjs';
import { cuvenWins, keelWins, cuvenLoses, keelLoses } from './result.mjs';
const sh = (x, r, o = .42) => soft(`<ellipse cx="${x}" cy="2" rx="${r}" ry="12" fill="#4B3F6E" opacity="${o}"/><ellipse cx="${x + 8}" cy="6" rx="${r * 1.7}" ry="19" fill="#4B3F6E" opacity="${o * .45}"/>`, 6);
const SPOT = { cuven: [[36, 92], [10, 165], [132, 92], [10, 165]], keel: [[-22, 92], [6, 160], [112, 92], [6, 160]] };
export const winner = (who, f = 0) => g({ s: who === 'cuven' ? .9 : .83 }, sh(...SPOT[who][f]), who === 'cuven' ? cuvenWins({ f, fx: !f }) : keelWins({ f, fx: !(f % 2) }));
const wet = (r) => soft(`<ellipse cx="6" cy="6" rx="${r}" ry="13" fill="#3B3566" opacity=".42"/>`, 6);
export const loser = (who, f = 0) => who === 'cuven' ? g({ s: .765 }, wet(230), g({ y: 153 }, cuvenLoses({ raft: false, water: false, f }))) : g({ s: .87 }, wet(200), g({ x: -8, y: 66 }, keelLoses({ raft: false, water: false, f })));
