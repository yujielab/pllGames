// grain.mjs: the paper of a painted picture on a sheet with holes. The grain takes the shape of what is painted there, so nothing shows where the sheet is empty.
const AREA = 'maskUnits="userSpaceOnUse" x="-407" y="0" width="2350" height="1080"';
/** `b` = the paint box of that picture (uid, paper); `body` in the coordinates of the 1536 x 1080 frame. */
export function grained(b, body) {
  const m = b.uid('gr'), [, dark, light] = b.paper(-407, 0, 2350, 1080).match(/^<g[^>]*>(.*)<\/g>(.*)$/s);
  return `<g id="${m}g">${body}</g><mask id="${m}" ${AREA} style="mask-type:alpha"><use href="#${m}g"/></mask><g mask="url(#${m})" style="mix-blend-mode:multiply">${dark}</g><g mask="url(#${m})">${light}</g>`;
}
