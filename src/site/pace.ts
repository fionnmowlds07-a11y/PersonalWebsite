/** How far you scroll before things move on, with a mouse or a trackpad. 1 was the first version, 2 is twice as slow. */
export const PACE = 2;
/** The carousel takes this much longer again */
export const CAROUSEL = PACE * 1.35;
/** The same two for a thumb, which has to swipe every bit of it: about one swipe for each chapter, and one for each project */
export const TOUCH = 0.75, TOUCH_CAROUSEL = 0.95;
/** Phones and tablets. The same words are in flypast.css and walk.css. */
export const thumb = () => matchMedia('(max-width: 900px), (pointer: coarse)').matches;
/** How many seconds the picture takes to catch up with the scroll. A finger expects it to keep up. */
export const glide = () => (thumb() ? 0.25 : 0.7);
