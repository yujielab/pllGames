// The big Keel of the room, facing RIGHT, 1 : 1 with the 1536 frame: trunk and head as separate pictures. NOSE = registration point of the trunk, NECK = pivot of the head.
import { uid, flipLight, at } from './ink.mjs';
import { duelHead, MOODS } from './duel_head.mjs';
import { duelBody, NECK as N } from './duel_body.mjs';
export const NOSE = [744, 480], NECK = [1536 - N[0], N[1]];
const HEAD = { x: 961, y: 436, rot: -8, s: 1.35 };                                                  // where the head sits, in the drawing that faces left
const right = fn => `<g transform="translate(1536 0) scale(-1 1)">${flipLight(fn)}</g>`;
// everything below y 1086 is a stretched strip, so that he reaches y 1170 on tall screens
const Y = 1086, B = 8, K = 11;
const long = draw => { const a = uid('bu'), b = uid('bu'); return `<clipPath id="${a}"><path d="M-200-100H1800V${Y}H-200Z"/></clipPath><clipPath id="${b}"><path d="M-200 ${Y - .1}H1800V${Y + B}H-200Z"/></clipPath><g transform="translate(0 ${Y}) scale(1 ${K}) translate(0 ${-Y})"><g clip-path="url(#${b})">${draw()}</g></g><g clip-path="url(#${a})">${draw()}</g>`; };
export const body = o => long(() => right(() => duelBody(o).toString()));
export const head = (mood, act) => right(() => { const F = duelHead(mood, act); return `<g transform="rotate(${F.tilt || 0} ${N[0]} ${N[1]})">${at(HEAD.x, HEAD.y, HEAD.rot, HEAD.s, F.toString())}</g>`; });
export const bust = (mood = 'grin', act = {}, o) => body(o) + head(mood, act);

// where a burger topping lies on the head: just above the brows. [x, y, tilt, width] in the coordinates of the pictures
const HIGH = { grin: -12, wait: -14, yawn: -20, oh: -22, hello: -26, tease_0: -20, tease_1: -18, tease_2: -16, poked: -32, glare: -10, blink: -10 };
const spin = ([x, y], a, [cx, cy]) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
export function crown(mood) {
  const F = MOODS[mood], [lx, ly] = [2, -100 + (HIGH[mood] || 0)], [a, b] = spin([lx * HEAD.s, ly * HEAD.s], HEAD.rot, [0, 0]), p = spin([HEAD.x + a, HEAD.y + b], F.tilt || 0, N);
  return [Math.round(1536 - p[0]), Math.round(p[1]), -(HEAD.rot + (F.tilt || 0)), Math.round(228 * HEAD.s)];
}
