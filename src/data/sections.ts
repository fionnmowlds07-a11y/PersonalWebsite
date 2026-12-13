// The seven graded headings from the CareersLab brief, in order. One tab each.
// Drives the tabs, next/previous links, the PDF archive page and `npm run words`.
// Turn draftMode off once every passage is your own: it hides word targets, suggestions and draft labels.
export const draftMode = false;

export interface Section { id: string; href: string; title: string; subtitle?: string; intro: string; words: [number, number] }

export const sections: Section[] = [
  { id: 'about', href: '/', title: 'About me', intro: '', words: [150, 250] },
  { id: 'learn-more', href: '/learn-more', title: 'Learn more', intro: 'The values and strengths behind the work.', words: [250, 350] },
  { id: 'others', href: '/learned-from-others', title: 'What I Learned from Others', intro: 'Seven talks, my notes from each, and what I took from them.', words: [450, 600] },
  { id: 'industry', href: '/professional-industry', title: 'Professional & Industry', subtitle: 'How I engaged with my profession', intro: 'Career Connect, Hilt interview preparation, networking, the Tines × ISE Hackathon and the Whop hackathon.', words: [200, 300] },
  { id: 'beyond', href: '/beyond-the-classroom', title: 'Beyond the Classroom', intro: 'Volunteering, coaching and mentoring.', words: [250, 350] },
  { id: 'developed', href: '/how-i-developed', title: 'How I Developed This Year', intro: 'What I did, what I learned, how I used it and what comes next.', words: [250, 350] },
  { id: 'next', href: '/where-next', title: 'Where Am I Going Next?', intro: 'My plan for the next 12 months.', words: [200, 300] },
];

// The extra tab. Kept out of `sections`, so it is not counted or archived.
export const projectsTab = { id: 'projects', href: '/projects', title: 'Projects' };

export const sectionById = (id: string) => sections.find((s) => s.id === id)!;

// Which graded tab uses each project as evidence, and its thumbnail.
export const projectHome: Record<string, string> = {
  rowvision: 'developed', rowcoach: 'developed', 'hardware-inspector': 'others', kidscope: 'beyond', studyrightireland: 'beyond', chimley: 'industry',
};
export const projectThumb: Record<string, { src: string; w: number; h: number }> = {
  rowvision: { src: '/evidence/rowvision-1-title.webp', w: 1400, h: 788 },
  rowcoach: { src: '/evidence/rowcoach-1-title.webp', w: 1400, h: 788 },
  chimley: { src: '/evidence/chimley-1-title.webp', w: 1400, h: 788 },
  studyrightireland: { src: '/evidence/studyrightireland-1-title.webp', w: 1400, h: 788 },
  kidscope: { src: '/evidence/kidscope.webp', w: 1400, h: 875 },
  'hardware-inspector': { src: '/evidence/hardware-inspector-1-cache-measurements.webp', w: 1400, h: 1327 },
};
