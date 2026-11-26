import cvUrl from '../content/CV.pdf?url';

// Replace every {{PLACEHOLDER}} with your real details.
// Unfilled links render as disabled plaques, so nothing points at a dead URL.
export const about = {
  name: 'Fionn Mowlds',
  tagline: 'Software engineer',
  lead: {
    start: "I'm Fionn. I am a student, studying Immersive Software Engineering. I have always been interested in computers, I want to use this interest to make a ",
    mark: 'real change',
    end: '.',
  },
  facts: [
    { label: 'Studying', value: 'The integrated BSc/MSc in Immersive Software Engineering at the University of Limerick, 2026 to 2030' },
    { label: 'Based in', value: 'Cork, Ireland' },
    { label: 'Building', value: 'RowVision, a free desktop app for Windows and Linux that scores rowing technique from ordinary phone footage, piloted with rowers at Shandon Boat Club, Cork Boat Club and University of Limerick Boat Club' },
    { label: 'Currently', value: 'Founder of StudyRight Ireland, volunteer web developer for Kidscope and part-time IT support at CJM Maritime' },
    { label: 'Secondary School', value: 'H1 in Computer Science, with Higher Level Mathematics and Physics. Voted prefect in 6th year to represent the student body in my school' },
    { label: 'Rowing', value: 'Represented Ireland in 2025 at the Junior Home International, and won the B Final of Championship Pairs at the Metropolitan Regatta, London, as an U17 pair against senior university crews. Now row for University of Limerick Boat Club' },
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
      note: 'Designed and delivered the website for a paediatric community child health service, now live at kidscope.ie and in active use. Gathered requirements from clinical staff and health directors, and integrated referral forms, sleep guides and clinical references.',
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
      note: 'Seasonal. Ran bar service alone on cruises of up to 75 guests, assisted tour guiding, docking and vessel maintenance.',
    },
  ],
  skills: [
    { group: 'Languages', items: 'Python, Java, HTML/CSS, JavaScript and TypeScript (reading knowledge)' },
    { group: 'Libraries', items: 'OpenCV, NumPy, ONNX Runtime, RTMPose' },
    { group: 'Cloud and deployment', items: 'AWS (CDK, ECS Fargate, CloudFront), Docker, Supabase, Vercel' },
    { group: 'Testing', items: 'pytest; unit, end-to-end and BDD testing; coverage gates in CI' },
    { group: 'Practices', items: 'CI/CD with GitHub Actions, code review via pull requests, pair programming, infrastructure as code, AI-assisted development with review' },
    { group: 'Developer tools', items: 'Git and GitHub, Linux terminal, Neovim, Claude Code, Ruff, mypy' },
    { group: 'Spoken', items: 'English (native), Irish (intermediate), Latin (intermediate)' },
  ],
  description:
    'Fionn Mowlds is a software engineering student looking for a residency or internship. See the projects and get in touch.',
  links: [
    { label: 'Email', href: 'mailto:fionnmowlds07@gmail.com' },
    { label: 'GitHub', href: 'https://github.com/fionnmowlds07-a11y' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/fionnmowlds/' },
    { label: 'CV', href: '/cv' },
  ],
};

export const cvFile = cvUrl;

export const isFilled = (value: string) => !value.includes('{{');
