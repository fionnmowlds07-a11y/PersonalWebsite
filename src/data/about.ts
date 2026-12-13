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
  // A wide photo under the quick facts
  feature: { img: '/evidence/shandon/ireland-junior-four.webp', w: 1400, h: 933, alt: 'Fionn at stroke, nearest the camera, in the Ireland junior men’s four, in green Rowing Ireland kit', caption: 'Stroking the Ireland junior men’s four, 2025' },
  // Quick facts on About me: a bold headline per row, then short details.
  facts: [
    { label: 'Studying', title: 'Immersive Software Engineering', details: ['Integrated BSc/MSc, University of Limerick', '2026 to 2030 (expected)', 'Year 1: Programming (Java and C), DevOps, Computer Architecture, Maths for CS, CareersLab'] },
    { label: 'Available', title: 'For residencies from summer 2027', details: [] },
    { label: 'Currently', title: 'Founder of StudyRight Ireland', details: ['Volunteer web developer for Kidscope', 'Part-time IT support at CJM Maritime'] },
    { label: 'Rowing', title: 'Represented Ireland, 2025 Junior Home International', details: ['Won the B Final of Championship Pairs at the Metropolitan Regatta, London, as U17s against senior university crews', 'Now row for University of Limerick Boat Club'] },
    { label: 'Coaching', title: 'Volunteer coach, Shandon Boat Club', details: ['Learn-to-row camps, mentoring beginners five years running'] },
    { label: 'School', title: 'Leaving Cert, Presentation Brothers College, Cork', details: ['H1 in Computer Science, Higher Level Maths and Physics', 'Elected School Prefect in 6th year'] },
    { label: 'Based in', title: 'Cork, Ireland', details: [] },
  ],
  experience: [
    {
      role: 'IT Support Officer',
      org: 'CJM Maritime Consultancy Ltd, Cork',
      when: 'Oct 2025 – Present',
      note: 'Part-time. Maintain IT systems, hardware and software for the sole Irish representative of International Registries Inc. (Marshall Islands Registry). Troubleshoot network, hardware and software issues end to end, and manage user onboarding, access and security controls for sensitive registry applications and data.',
    },
    {
      role: 'Volunteer Web Developer',
      org: 'Kidscope, NICHE Health Project (Cork) CLG, HSE South West',
      when: 'Aug 2026 – Present',
      note: 'Designed and delivered the website for a paediatric community child health service, now live and in active use. Gathered requirements from clinical staff and health directors, and integrated referral forms, sleep guides and clinical references.',
    },
    {
      role: 'Volunteer Coach',
      org: 'Shandon Boat Club, Cork',
      when: 'Summer camps',
      note: 'Mentored beginner rowers at the club’s learn-to-row camps every year for five consecutive years.',
    },
    {
      role: 'Crew Assistant',
      org: 'Cork Harbour Cruises',
      when: 'Jun 2022 – Aug 2026',
      note: 'Seasonal. Ran bar service independently on event cruises of up to 75 guests, and supported the lead guide as assistant tour guide. Assisted with docking and routine vessel maintenance, including engine oil changes.',
    },
  ],
  skills: [
    { group: 'Languages', items: 'Python, Java, HTML/CSS, JavaScript and TypeScript (reading knowledge)' },
    { group: 'Libraries', items: 'OpenCV, NumPy, ONNX Runtime, RTMPose' },
    { group: 'Cloud and deployment', items: 'AWS (CDK, ECS Fargate, CloudFront), Docker, Supabase, Vercel' },
    { group: 'Testing', items: 'pytest; unit, end-to-end and BDD testing; coverage gates in CI' },
    { group: 'Practices', items: 'CI/CD with GitHub Actions, code review via pull requests, pair programming, infrastructure as code, AI-assisted development with review' },
    { group: 'Tools', items: 'Git and GitHub, Linux terminal, Neovim, Claude Code, Ruff, mypy' },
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
