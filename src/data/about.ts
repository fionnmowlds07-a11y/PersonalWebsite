import cvUrl from '../content/CV.pdf?url';

// Replace every {{PLACEHOLDER}} with your real details.
// Unfilled links render as disabled plaques, so nothing points at a dead URL.
export const about = {
  name: 'Fionn Mowlds',
  tagline: 'Software engineer',
  lead: "I'm Fionn, a student-athlete studying Immersive Software Engineering at the University of Limerick. You may already know that, but this website tells you who I really am, beyond the surface level.",
  standout: {
    start: 'I try to build software for purpose, not for bloat. I like creating things that have an impact, whether that is RowVision, a free tool for rowers to analyse their stroke, StudyRight Ireland, a free tool for students to track their study, or Kidscope, a live site for an HSE child health clinic. I like to make an ',
    mark: 'Impact',
    end: '!',
  },
  // Quick facts on About me: a bold headline per row, then short details.
  facts: [
    { label: 'Studying', title: 'Immersive Software Engineering', details: ['Integrated BSc/MSc, University of Limerick', '2026 to 2030'] },
    { label: 'Currently', title: 'Founder of StudyRight Ireland', details: ['Volunteer web developer for Kidscope', 'Part-time IT support at CJM Maritime'] },
    { label: 'Rowing', title: 'Represented Ireland, 2025 Junior Home International', details: ['Won the B Final of Championship Pairs at the Metropolitan Regatta, London, as U17s against senior university crews', 'Now row for UL'] },
    { label: 'Coaching', title: 'Volunteer coach, Shandon Boat Club', details: ['Learn-to-row camps, mentoring beginners five years running'] },
    { label: 'School', title: 'H1 in Computer Science', details: ['Voted prefect in 6th year'] },
    { label: 'Based in', title: 'Cork, Ireland', details: [] },
  ],
  experience: [
    {
      role: 'IT Support Officer',
      org: 'CJM Maritime Consultancy, Cork',
      when: 'Oct 2025 – Present',
      note: 'Part-time. Maintain IT systems for the sole Irish representative of the Marshall Islands Registry, from network and hardware issues to user onboarding, access management and security controls.',
    },
    {
      role: 'Volunteer Web Developer',
      org: 'Kidscope, NICHE Health Project (Cork) CLG, HSE South West',
      when: 'Aug 2026 – Present',
      note: 'Build and structure web content for a paediatric community child health service, from referral forms to sleep guides. Gathered requirements from clinical staff and health directors, and the site is now live and in active use.',
    },
    {
      role: 'Crew Assistant',
      org: 'Cork Harbour Cruises',
      when: 'Jun 2022 – Aug 2026',
      note: 'Seasonal. Ran bar service alone on cruises of up to 75 guests, assisted tour guiding, docking and vessel maintenance.',
    },
  ],
  skills: [
    { group: 'Languages', items: 'Python, Java, TypeScript, JavaScript, SQL, HTML/CSS' },
    { group: 'Frameworks', items: 'React, Next.js, Electron, Three.js' },
    { group: 'Libraries', items: 'OpenCV, NumPy, ONNX Runtime, RTMPose (rtmlib)' },
    { group: 'Backend and cloud', items: 'AWS (CDK, ECS Fargate, CloudFront), PostgreSQL, Supabase, Docker, Vercel' },
    { group: 'Testing and CI', items: 'pytest, Vitest, Playwright, GitHub Actions' },
    { group: 'AI', items: 'OpenAI API, Claude API' },
    { group: 'Developer tools', items: 'Git and GitHub, Linux (Arch), Neovim, Claude Code' },
    { group: 'Spoken', items: 'English (native), Irish (intermediate), Latin (intermediate)' },
  ],
  description:
    'Fionn Mowlds is a software engineer looking for an internship. See the projects and get in touch.',
  links: [
    { label: 'Email', href: 'mailto:fionnmowlds07@gmail.com' },
    { label: 'GitHub', href: 'https://github.com/fionnmowlds07-a11y' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/fionnmowlds/' },
    { label: 'CV', href: '/cv' },
  ],
};

export const cvFile = cvUrl;

export const isFilled = (value: string) => !value.includes('{{');
