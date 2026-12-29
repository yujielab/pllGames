// goldboard.mjs: the board on which the golden order is built: the round board of every day with a rim of gold and the coin of the golden ticket on its front.
import { PLATE, plate } from '../counter/gear.mjs';
import { goldCoin } from '../duelhud/extras.mjs';
import { soft } from '../duelhud/parts.mjs';
/** Same place and size as plate(). The coin hangs over the lower edge of the paper, left of its corner. */
export const goldBoard = () => plate(true) + `<g transform="translate(${PLATE[0]} ${PLATE[1] + 50})">${soft(`<ellipse cx="3" cy="4" rx="25" ry="23" fill="#6A2A12" opacity=".5"/>`, 2)}<g transform="scale(.8)">${goldCoin()}</g></g>`;
