// Work outside the course, shown on About me and as status lines on Projects.
// Every claim here is already stated in the project's own page: keep them in step.
// lead: shown large. home: false keeps it off About me (its status still shows on Projects). deck: plays the project's slide deck in place of a screenshot.
export interface Featured { id: string; status?: string; award?: boolean; lead?: boolean; home?: boolean; deck?: string; line: string; external?: { label: string; href: string } }

export const featured: Featured[] = [
  {
    id: 'rowvision',
    lead: true,
    status: 'Live, in use by rowers around Ireland',
    line: 'A desktop app that turns phone footage from a coaching launch into a breakdown of every stroke, for every rower in the boat, with an honest rating of how far each number can be trusted.',
    deck: '/rowvision/index.html',
    external: { label: 'rowvision.app', href: 'https://rowvision.app' },
  },
  {
    id: 'chimley',
    status: 'Best Innovator award, Tines × ISE Hackathon 2026',
    award: true,
    lead: true,
    deck: '/chimley/index.html',
    line: "A food bank rota that meets volunteers where they already are: replies on WhatsApp, Messenger or a tick on the whiteboard all land in one Tines workflow and one live dashboard. Built in a day by a team of four: I built the Facebook Messenger side and the coordinator dashboard.",
  },
  {
    id: 'studyrightireland',
    lead: true,
    status: 'Live, used in five Cork schools',
    line: 'A Leaving Cert study platform, free to start: study hours, past exam questions by topic, and answers marked against SEC marking schemes.',
    deck: '/studyrightireland/index.html',
    external: { label: 'studyrightireland.com', href: 'https://studyrightireland.com' },
  },
  {
    id: 'rowcoach',
    lead: true,
    line: "An Android rowing coach that takes the river's current out of the split, so pieces rowed upstream and downstream can be compared.",
    deck: '/rowcoach/index.html',
    external: { label: 'GitHub', href: 'https://github.com/fionnmowlds07-a11y/Neutral-split-phone-app' },
  },
  {
    id: 'kidscope',
    home: false,
    status: 'Live, HSE South West',
    line: 'A public health portal for a paediatric community child health service, built with clinical staff, with an accessibility toolbar built in.',
    external: { label: 'kidscope.ie', href: 'https://kidscope.ie' },
  },
];

export const featuredById = (id: string) => featured.find((f) => f.id === id);
