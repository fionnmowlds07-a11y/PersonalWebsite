// The tabs in the side panel. The graded CareersLab tabs are still being written in the mockup
// (~/PersonalWebsiteMockUp) and join this list as each one is finished.
export const draftMode = false;

export interface Section { id: string; href: string; title: string; subtitle?: string; intro: string; words: [number, number] }

export const sections: Section[] = [
  { id: 'about', href: '/', title: 'About me', intro: '', words: [150, 250] },
];

// The extra tab, after the graded ones.
export const projectsTab = { id: 'projects', href: '/projects', title: 'Projects' };

export const sectionById = (id: string) => sections.find((s) => s.id === id)!;

export const projectThumb: Record<string, { src: string; w: number; h: number }> = {
  rowvision: { src: '/evidence/rowvision-1-title.webp', w: 1400, h: 788 },
  rowcoach: { src: '/evidence/rowcoach-1-title.webp', w: 1400, h: 788 },
  chimley: { src: '/evidence/chimley-1-title.webp', w: 1400, h: 788 },
  studyrightireland: { src: '/evidence/studyrightireland-1-title.webp', w: 1400, h: 788 },
  kidscope: { src: '/evidence/kidscope.webp', w: 1400, h: 875 },
  'hardware-inspector': { src: '/evidence/hardware-inspector-1-cache-measurements.webp', w: 1400, h: 1327 },
};
