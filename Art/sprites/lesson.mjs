// lesson: the pointing glove and the light of the first lesson.
import { guide, iris } from '../toon/lesson/guide.mjs';
export const sprites = {
  guide_0: { draw: () => String(guide(0)), box: [-130, -90, 270, 360] }, guide_1: { draw: () => String(guide(1)), box: [-130, -90, 270, 360] },
  iris: { draw: iris, box: [-256, -256, 512, 512], k: 1 },
};
