// The six projects, in the order they come round. They all stand in the same black showroom, so each brings its own colour, logo and lettering.
import { copy } from '../compare/copy';
export interface Project { /** makes the big name on its page smaller, where the letters are wide */ fit?: number; slug: string; name: string; /** its own colour: the light, the outlines, the big letters and the button */ colour: string; /** its logo, where it has one */ logo?: string; /** the lettering it uses for its own name, where it has one: family, weight, stretch and spacing */ type?: { family: string; weight: number; wide?: string; tight?: number }; /** the name when it lies over the project's own picture */ over?: string; line: string; text: string; link?: readonly string[]; note?: string; role: string }
export const ROOM = '#070808', INK = '#f3f5f3';
const at = (file: string) => `/site/logos/${file}`;
export const projects: Project[] = [
  { slug: 'rowvision', name: 'RowVision', colour: '#35d07f', logo: at('rowvision.webp'), type: { family: 'Bricolage Grotesque Variable', weight: 800, tight: -0.03 }, over: '#ffffff', line: copy.rowvision.title, text: copy.rowvision.text, link: copy.rowvision.link, role: 'Founder and only developer' },
  { slug: 'studyrightireland', name: 'StudyRight', fit: 0.93, colour: '#89bf53', logo: at('studyrightireland.webp'), type: { family: 'Lexend Mega Variable', weight: 800, tight: -0.09 }, over: '#1c6b45', line: copy.study.title, text: copy.study.text, link: copy.study.link, role: 'Founder' },
  { slug: 'rowcoach', name: 'RowCoach', fit: 0.87, colour: '#ffd400', logo: at('rowcoach.svg'), line: copy.rowcoach.title, text: copy.rowcoach.text, link: copy.rowcoach.link, role: 'Only developer' },
  { slug: 'chimley', name: 'Chimley', colour: '#e0482d', logo: at('chimley.svg'), type: { family: 'Archivo Variable', weight: 800, wide: '112%', tight: -0.03 }, over: '#f4efe6', line: copy.chimley.title, text: copy.chimley.text, note: copy.chimley.award, role: 'One of a team of four' },
  { slug: 'hardware-inspector', name: 'Hardware Inspector', colour: '#5b86ff', over: '#ffffff', line: copy.hardware.title, text: copy.hardware.text, role: 'One of a team of four' },
  { slug: 'kidscope', name: 'Kidscope', colour: '#6bbbe3', logo: at('kidscope.svg'), over: '#ffffff', line: copy.kidscope.title, text: copy.kidscope.text, link: copy.kidscope.link, role: 'Volunteer web developer' },
];
/** The lettering for a project's name, as CSS */
export const lettering = (p: Project) => `--type:${p.type ? `'${p.type.family}'` : 'var(--head)'};--weight:${p.type?.weight ?? 720};--wide:${p.type?.wide ?? (p.type ? '100%' : '112%')};--tight:${p.type?.tight ?? -0.02}em`;
/** Everything a page needs to look like the project */
export const look = (p: Project) => `--fit:${p.fit ?? 1};--room:${ROOM};--ink:${INK};--letters:${p.colour};--over:${p.over ?? p.colour};--long:${Math.max(...p.name.split(' ').map((w) => w.length))};${lettering(p)}`;
