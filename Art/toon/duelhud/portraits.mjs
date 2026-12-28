// portraits.mjs: the real heads of the cast, fitted into a porthole glass of radius 60.
import { at } from './parts.mjs';
import { headFig } from './cuven_head.mjs';
import { keelHead } from './keel_copy.mjs';
export const cuvenPortrait = (mood = 'happy') => at(0, 0, 0, 1, at(-73, -57, 0, .212, headFig(mood).toString()));
export const keelPortrait = (mood = 'doubtful') => at(2, 9, 0, .3, keelHead(mood));
