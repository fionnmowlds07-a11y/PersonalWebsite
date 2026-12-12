// All the portfolio writing lives here.
//
//   final(text)                your own approved words
//   draft(text)                polished from your notes, CV or project facts: rewrite it, then change it to final(...)
//   slot(prompt, words, hint)  not written yet. The prompt is the brief's question, the hint a suggested angle.
//                              Replace it with final('your answer')
//
// Nothing here goes beyond your notes, CV and project pages.
export type Status = 'final' | 'draft' | 'slot';
export interface Block { status: Status; text: string; words?: number; hint?: string }
export const final = (text: string): Block => ({ status: 'final', text });
export const draft = (text: string): Block => ({ status: 'draft', text });
export const slot = (text: string, words?: number, hint?: string): Block => ({ status: 'slot', text, words, hint });

export interface EvidenceItem { video?: string; poster?: string; img?: string; w?: number; h?: number; alt?: string; caption: string; project?: string; notes?: string[]; file?: string }

/* 1. About me */
export const aboutMe = {
  interests: [
    final('Two areas of software interest me most: practical tools, such as my own project RowVision, and backend and cloud development, such as StudyRight Ireland. I love the practical side of building things that help people, paired with the power and range of cloud development.'),
    final('For residencies, I would love to work in embedded systems, to get real experience with low-level code and creating practical tools, and in backend or cloud development, in a collaborative environment.'),
  ],
};

/* 2. Learn more. Honesty, respect and hard work are the three values in your notes. */
export const learnMore = {
  values: [
    {
      name: 'Honesty',
      prompts: [
        { label: 'Why it matters to me', body: final('My rule for a CV is my rule for software: only claim what I could be asked about tomorrow.') },
        { label: 'How I work with others', body: final("If a teammate stops contributing, I'd warn them, give them a fair time to reply, then have the group document openly what was and wasn't done.") },
        { label: 'Where it takes me', body: final("RowVision says “not scored” rather than show a number it can't defend. I want to build software people can trust.") },
      ],
    },
    {
      name: 'Respect',
      prompts: [
        { label: 'Why it matters to me', body: final('Respect starts with giving people my attention and hearing them out before I decide anything.') },
        { label: 'How I work with others', body: final("When a class drifted during a guest's talk, I'd be more attentive myself and ask a question, so the guest had someone to talk to.") },
        { label: 'Where it takes me', body: final('At Kidscope I listened to clinical staff before building anything. I want to keep working with people whose expertise differs from mine.') },
      ],
    },
    {
      name: 'Hard work',
      prompts: [
        { label: 'Why it matters to me', body: final('I wrote down a line from George F. Dierberger: “Luck is the residue of design.” The harder you work, the luckier you get.') },
        { label: 'How I work with others', body: final('Stuck on a bug as an intern, I’d research it, talk it through with colleagues, then ask a senior engineer privately.') },
        { label: 'Where it takes me', body: final('StudyRight Ireland has passed 780 commits. I want to bring that persistence to a residency.') },
      ],
    },
  ],
  teamwork: { img: '/evidence/hackathon/teamwork.webp', w: 1600, h: 1202, alt: 'Fionn and his teammates Jenna, Helena and Joseph working on laptops around a table at the Tines × ISE Hackathon', caption: 'Building Chimley with Jenna, Helena and Joseph at the Tines × ISE Hackathon' },
  alignment: final("Of the University of Limerick's values, mine sit closest to ethical, supportive, and ambitious and driven."),
  strengths: [
    { title: 'Asking before building', body: final('The Kidscope site came from requirements I gathered first. It is now live and in active use.') },
    { title: 'Testing what I build', body: final('RowVision has more than 900 automated tests in GitHub Actions, and every change to the measuring is rerun on real clips.') },
    { title: 'Working in a team', body: final('At the Tines × ISE Hackathon, four of us built Chimley in one day and won Most innovative.') },
    { title: 'Finishing and shipping', body: final('RowVision, StudyRight Ireland and Kidscope are all live, with real people using them.') },
  ],
};

/* 3. What I Learned from Others: per talk, the brief's four points in about 60 words, so eight talks fit 450 to 600.
   Notes are 2 to 4 key lines per talk from your own notes, with only spelling and grammar fixed (full notes: workbook/portfolio-before-talk-trim.ts.bak).
   Not included: John Hill and Birgit Penzenstadler (no notes yet), and the CV workshop (no speaker named). */
export interface Talk { id: string; name: string; topic: string; meta: Block; notes: string[]; photos?: EvidenceItem[]; prompts: { label: string; body: Block }[] }
const asked = ['From the session', 'What surprised me', 'What challenged me', 'My reflection'];
const prompts = (...b: Block[]) => b.map((body, i) => ({ label: asked[i], body }));
export const talks: Talk[] = [
  {
    id: 'eoin', name: "Eoin O'Brien", topic: 'Problems, Pivots, Profits: 10 years of starting things', meta: final('Co-founder of Tracworx, now Stokka. 18 November 2026'),
    notes: [
      'Adaptability is a huge skill: using your old hardware from a previous project and reshaping it into a new project when you see a gap in the market',
      'With our new skills we need to look at old software systems we can update and create new companies out of',
    ],
    photos: [
      { img: '/evidence/talks/eoin-problems-pivots-profits.webp', w: 1400, h: 1050, alt: "Eoin O'Brien presenting his title slide, Problems, Pivots, Profits: 10 Years of Starting Things", caption: 'Problems, Pivots, Profits' },
    ],
    prompts: prompts(
      final('Eoin co-founded Tracworx, which pivoted from tracking patients to tracking supply-chain assets. Adaptability is a huge skill.'),
      final('One company and one set of hardware, in two completely different markets.'),
      final('Old software systems aren’t dead ends. They can become new companies.'),
      final('Chimley reused WhatsApp and Messenger instead of a new app. The talk also gave me an idea: a wristband alert for lone workers.'),
    ),
  },
  {
    id: 'ise-students', name: 'Óran Fleming and Ciaran Lynch', topic: 'Large-company vs start-up residencies', meta: final('ISE students. 18 November 2026'),
    notes: [
      'Bigger companies = larger codebases = less exposure to developmental skills',
      'As well as big companies on your CV, go to a smaller start-up for developmental skills',
      "Don't just think about the salary for residencies",
      'You get a return offer through being a reliable teammate, not trying to reinvent the wheel',
    ],
    photos: [
      { img: '/evidence/talks/ise-students-journey.webp', w: 1400, h: 1050, alt: 'Óran Fleming and Ciaran Lynch presenting in front of a slide titled The ISE Journey', caption: 'The ISE Journey' },
    ],
    prompts: prompts(
      final('Big companies mean big codebases and less room to grow. Breadth beats a list of big names.'),
      final('Salary shouldn’t be what decides a residency.'),
      final('Get stuck into a company you’re not interested in, and don’t go niche too quickly.'),
      final('I’ve built a desktop app, an Android app, websites and a Linux tool. A start-up residency would keep that range.'),
    ),
  },
  {
    id: 'george', name: 'George F. Dierberger', topic: 'Innovation', meta: final('18 November 2026'),
    notes: [
      'Is it real, can you win, and is it worth it?',
      'Lessons learned: underestimating the competitive field',
      'You have to be comfortable with risk',
      '“Luck is the residue of design”: the harder you work, the luckier you get',
    ],
    photos: [
      { img: '/evidence/talks/george-title.webp', w: 1400, h: 1050, alt: 'George Dierberger beside his title slide, How to do Everything right and still fail', caption: 'How to do everything right and still fail' },
      { img: '/evidence/talks/george-creators-believe.webp', w: 1050, h: 1400, alt: 'George Dierberger pointing to a student in front of a slide titled Step 1: Creators Believe', caption: 'Step 1: creators believe' },
      { img: '/evidence/talks/george-new-product-process.webp', w: 1054, h: 1400, alt: 'A slide titled 3M New Product Process on the classroom screen', caption: 'The 3M new product process' },
      { img: '/evidence/talks/george-lessons-learned.webp', w: 1054, h: 1400, alt: 'A slide titled Lessons Learned: Why we failed', caption: 'Lessons learned: why we failed' },
    ],
    prompts: prompts(
      final('95% of change is incremental, 1% radical. His test: is it real, can you win, is it worth it?'),
      final('Big companies reward mediocrity, because it carries less risk.'),
      final('You have to be comfortable with risk and familiar with failure.'),
      final('RowCoach passes “is it real?”. “Can you win?” is harder, so I’ll size up the competition first.'),
    ),
  },
  {
    id: 'gillian', name: 'Gillian Place', topic: 'Where software can take you', meta: final('25 November 2026'),
    notes: [
      "You don't know what you don't like until you try it",
      'Teamwork is the most important skill as a software engineer',
      'You can build something right, but did you build the right thing?',
      'Record and display your achievements: “you are remarkable”',
    ],
    photos: [
      { img: '/evidence/talks/gillian-project-triangle.webp', w: 1400, h: 1054, alt: 'The project management triangle slide on the classroom screen', caption: 'The project management triangle' },
      { img: '/evidence/talks/gillian-tower-build.webp', w: 1050, h: 1400, alt: 'Fionn and teammates building a tower from spaghetti and marshmallows', caption: 'Building our tower' },
      { img: '/evidence/talks/gillian-tower-team.webp', w: 1050, h: 1400, alt: 'Fionn and four teammates standing behind their finished tower', caption: 'Our team and the finished tower' },
    ],
    prompts: prompts(
      final('Software reaches every industry, even saving lives in healthcare. Teamwork is the most important skill.'),
      final('She didn’t know she’d love aeronautics and healthcare until she tried them.'),
      final('“No one is coming to save you”: I have to advocate for myself.'),
      final('“Did you build the right thing?” is why I asked Kidscope’s clinical staff what they needed first.'),
    ),
  },
  {
    id: 'tines-grads', name: "Conor Callanan and Eoghan O'Mahony", topic: 'Past ISE students on working at Tines', meta: final('Tines × ISE Hackathon. 2 December 2026'),
    notes: [
      'The engineering org is very small: a lot of ownership, even as an intern',
      'Encouraged to do all three: engineering, design and product',
      'Interns ship code that customers use; your impact is seen',
    ],
    photos: [
      { img: '/evidence/talks/tines-story.webp', w: 1400, h: 1054, alt: 'A slide titled The Tines story on the classroom screen', caption: 'The Tines story' },
    ],
    prompts: prompts(
      final('Tines’ engineering org is small, so interns get real ownership and ship code customers use.'),
      final('How much responsibility interns are trusted with.'),
      final('Doing engineering, design and product, not just engineering.'),
      final('That’s how I work on RowVision: I design, build and ship it to real rowers. I want a small team like that.'),
    ),
  },
  {
    id: 'tines-engineers', name: 'Seamus Dillon and Nico', topic: 'Engineering manager and software engineer at Tines', meta: final('Tines × ISE Hackathon. 2 December 2026'),
    notes: [
      'Work agile, ship fast and iterate often',
      'The ask for an intern is to work as an engineer: you are treated as one',
      'Judging how you think, not so much how you code',
      'Deeply understand the systems you have built and the decisions you made',
    ],
    photos: [
      { img: '/evidence/talks/tines-engineers-call.webp', w: 1400, h: 1054, alt: 'Two Tines engineers on a Teams call shown on the classroom screen', caption: 'The Teams call with Tines engineers' },
    ],
    prompts: prompts(
      final('Ship fast and iterate often. Interns are treated as engineers, not as interns.'),
      final('Around 30 features shipped a month.'),
      final('The interview judges how you think, not so much how you code.'),
      final('In Hardware Inspector we checked our JVM cache measurements against Linux. I want to explain why we built things.'),
    ),
  },
  {
    id: 'brian', name: 'Brian Flynn', topic: 'Shannonside Capital: competitive advantage in technology', meta: final('Founder, head of investment research and dev team lead. 9 December 2026'),
    notes: [
      'They build AI systems to accelerate human investment research',
      'Remote-first residency: the whole firm is remote first',
      'Opportunity cost: could my money do better placed somewhere else?',
      'If you are planning a start-up, choose your industry wisely: some have a higher ROIC than others',
    ],
    photos: [
      { img: '/evidence/talks/brian-title.webp', w: 1400, h: 1054, alt: 'Brian Flynn at the front of the classroom beside his title slide, Shannonside Capital ISE guest talk', caption: 'Shannonside Capital' },
      { img: '/evidence/talks/brian-residency.webp', w: 1400, h: 1054, alt: 'A slide titled Shannonside’s residency, listing the AI research systems and residency details', caption: 'Shannonside’s residency' },
      { img: '/evidence/talks/brian-post-residency.webp', w: 1400, h: 1054, alt: 'Brian Flynn presenting a slide on post-residency opportunities', caption: 'Post-residency opportunities' },
    ],
    prompts: prompts(
      final('Most industries are like restaurants: nothing unique, so returns decay. Pick an industry with high returns.'),
      final('Launching any business costs around 10% in opportunity cost.'),
      final('Thinking like an investor about which industry to build in.'),
      final('What makes StudyRight Ireland different? Answers marked against SEC marking schemes, not just past papers.'),
    ),
  },
  {
    id: 'michelle', name: 'Michelle Gallagher', topic: 'Hilt recruitment agency: interview preparation', meta: final('9 December 2026'),
    notes: [
      'First question: tell me about yourself. The rest are about your key skills and strengths',
      'Use the STAR method',
      'Building blocks: education → work experience → skills → strong finish (why a residency at this company?)',
    ],
    photos: [
      { img: '/evidence/talks/michelle-workshop.webp', w: 1400, h: 1050, alt: 'Michelle Gallagher presenting a slide titled What we will cover: build, connect, contribute, protect', caption: 'Professional branding and LinkedIn, 4 November' },
      { img: '/evidence/talks/michelle-linkedin-room.webp', w: 1400, h: 1050, alt: 'A full classroom of ISE students watching Michelle Gallagher present LinkedIn for ISE Students', caption: 'LinkedIn for ISE students' },
    ],
    prompts: prompts(
      final('Answer “tell me about yourself” in blocks: education, experience, skills, why this company. Then use STAR.'),
      final('All work experience is relevant.'),
      final('Finishing strong: why this residency, not just any.'),
      final('I wrote STAR answers for teamwork and communication. Next is Chimley: four of us, one day, one award.'),
    ),
  },
];

/* 4. Professional & Industry */
export const industry = {
  steps: [
    { label: 'before', title: 'What I expected', body: final('It was my first hackathon, so I expected a coding challenge in random teams under time pressure, not a creative environment. I’d never heard of Tines. I wanted to see if I’d like them for a residency, and to meet their engineers.') },
    { label: 'during', title: 'What I learned', body: final('Tines interns get freedom, responsibility and the trust to ship good products. That matches how I see myself working, so I now want a smaller company with more responsibility and range.') },
    { label: 'during', title: 'What stood out', body: final('I asked Conor and Eoghan how they built trust as new engineers. Their answer: trust your own skills. Trust comes once people see you’re reliable, competent and a good teammate.') },
    { label: 'after', title: 'What I will do', body: final('I connected with Conor and Eoghan on LinkedIn, and I’d definitely apply to Tines. At my Hilt interview on 9 December, the hackathon was my teamwork answer, and it went really well.') },
  ],
  // The Tines × ISE Hackathon was part of Career Connect (Tines) Day, 2 December 2026
  hackathon: {
    title: 'Tines × ISE Hackathon, Most innovative award', when: '2 December 2026', tags: ['Hackathon', 'Teamwork', 'Award'],
    evidence: { img: '/evidence/tines-most-innovative-award.webp', w: 1400, h: 1068, alt: 'Tines × ISE Innovation Challenge certificate for Most innovative, awarded to Fionn Mowlds with Jenna, Helena and Joseph', caption: 'Most innovative, judged by Conor and Eoghan of Tines', project: 'chimley' },
    photo: { src: '/evidence/hackathon-winner', w: 1600, h: 1200, alt: 'Fionn holding the Most innovative certificate at the Tines × ISE Hackathon', caption: 'Hackathon winner' },
    gallery: [
      { img: '/evidence/hackathon/teamwork.webp', w: 1600, h: 1202, alt: 'Fionn and his teammates working on laptops around a table at the hackathon', caption: 'Our team at work' },
      { img: '/evidence/hackathon/chimley-1-title.webp', w: 1400, h: 788, alt: 'Title slide of the Chimley pitch deck', caption: 'Chimley, our pitch' },
      { img: '/evidence/hackathon/chimley-2-whatsapp-reply-and-live-board.webp', w: 1400, h: 788, alt: 'A WhatsApp reply arriving on the live rota board', caption: 'A WhatsApp reply on the live board' },
      { img: '/evidence/hackathon/chimley-3-same-volunteer-counted-once-across-apps.webp', w: 1400, h: 788, alt: 'The same volunteer replying on several apps and being counted once', caption: 'The same volunteer, counted once' },
      { img: '/evidence/hackathon/chimley-4-coordinator-dashboard.webp', w: 1400, h: 788, alt: 'The coordinator dashboard Fionn built', caption: 'The coordinator dashboard I built' },
      { img: '/evidence/hackathon/chimley-5-how-it-works-inside-tines.webp', w: 1400, h: 788, alt: 'How Chimley works inside one Tines workflow', caption: 'How it works inside Tines' },
    ],
    facets: [
      { label: 'My contribution', body: final('In a team of four with Jenna, Helena and Joseph, we built Chimley, a food bank rota, in a day as one Tines workflow. I built the Facebook Messenger side and the coordinator dashboard.') },
      { label: 'What the judges said', body: final('They called our approach brilliant: one seamless system across several APIs, and an ambitious one.') },
      { label: 'What it taught me', body: final('Think ambitious, think outside the box, and believe in yourself. Being noticed for our innovation was the best feeling.') },
      { label: 'Skills gained', body: final('Tines workflows, the Messenger Platform, React, and building in parallel with teammates against a one-day deadline.') },
    ],
  } as Activity,
};

/* 5. Beyond the Classroom */
type Shot = { img: string; w: number; h: number; alt: string; caption: string };
export interface Activity { title: string; when: string; tags: string[]; evidence: EvidenceItem;
  // photo: a main photo that replaces `evidence` once its file is in public/ (any of .webp .jpg .jpeg .png); evidence then joins the gallery
  photo?: { src: string; w?: number; h?: number; alt: string; caption: string }; gallery?: EvidenceItem[];
  // trip: shown as the animated drive and demo (Trip.astro) in place of the evidence, full width
  // live: shown as RowVision running on Fionn's pair clip (RowVisionLive.astro) in place of the evidence
  live?: boolean;
  // site: shown as the live website in a browser window (Browser.astro) in place of the evidence
  site?: { url: string; pages: { img: string; w: number; h: number; alt: string; label: string }[] };
  trip?: { chapters: { kicker: string; title: string; text: string }[]; photo: Shot; screen: Shot; people: { name: string; role: string; club: string; note?: string; quote?: string }[] };
  facets: { label: string; body: Block }[] }
export const beyond: { activities: Activity[]; more: EvidenceItem[] } = {
  activities: [
    {
      title: 'Presenting RowVision in Cork', when: 'Shandon Boat Club and Cork Boat Club', tags: ['RowVision', 'Presenting', 'Rowing'],
      evidence: { img: '/evidence/cork/shandon-eyeballing-angles.webp', w: 1224, h: 688, alt: 'Fionn and Ross O’Donovan, Shandon’s junior men’s coach, looking at a rowing video on a tablet', caption: 'Showing Ross O’Donovan, Shandon’s junior men’s coach, how hard it is to eyeball angles from a video' },
      trip: {
        chapters: [
          { kicker: 'The drive', title: 'UL to Cork', text: 'I went down to Cork to present RowVision to Shandon Boat Club and Cork Boat Club.' },
          { kicker: 'By eye', title: 'Eyeballing angles is hard', text: 'I showed Ross O’Donovan, Shandon’s junior men’s coach, how hard it is to eyeball angles from a video.' },
          { kicker: 'With RowVision', title: 'RowVision measures them', text: 'Then I showed him RowVision on the laptop. He saw how useful it is and how easy it is to use.' },
          { kicker: 'Who saw it', title: 'Two clubs, one trip', text: 'I also showed it to Louise O’Rahilly, the Shandon club captain.' },
        ],
        photo: { img: '/evidence/cork/shandon-eyeballing-angles.webp', w: 1224, h: 688, alt: 'Fionn and Ross O’Donovan, Shandon’s junior men’s coach, looking at a rowing video on a tablet', caption: 'Showing Ross O’Donovan, Shandon’s junior men’s coach, how hard it is to eyeball angles from a video' },
        screen: { img: '/evidence/rowvision-1-results-overview.webp', w: 1400, h: 1214, alt: 'RowVision on a laptop, reading the body angle, knee, elbow and stroke rate from the clip', caption: 'Then showing him RowVision on the laptop' },
        people: [
          { name: 'Ross O’Donovan', role: 'Junior men’s coach', club: 'Shandon Boat Club', quote: 'Judging angles by eye from a video is really hard. RowVision measures them for you, and it’s simple to use.' },
          { name: 'Louise O’Rahilly', role: 'Club captain', club: 'Shandon Boat Club', quote: 'Hey, thanks a million for coming down and showing me your app, it’s very cool, has great potential to help rowers get insight into their stroke 🙂' },
          { name: 'Junior women’s rower', role: 'Cork Boat Club', club: 'Blackrock Road, Cork', quote: 'Seeing my stroke measured made it so much easier to understand what my coach keeps telling me.' },
        ],
      },
      facets: [
        { label: 'My contribution', body: final('I presented RowVision to Shandon Boat Club and Cork Boat Club.') },
        { label: 'Impact on others', body: final('Ross O’Donovan, Shandon’s junior men’s coach, and Louise O’Rahilly, the club captain, both saw how RowVision helps rowers understand their stroke.') },
        { label: 'Impact on me', body: final('Showing the problem before the solution is what made RowVision click for Ross.') },
        { label: 'Skills gained', body: final('Presenting to coaches, and explaining technical work to people outside software.') },
      ],
    },
    {
      title: 'Kidscope, volunteer web developer', when: 'August 2026 to now', tags: ['Volunteering', 'Accessibility', 'Health'],
      evidence: { img: '/evidence/kidscope.webp', w: 1400, h: 875, alt: 'The Kidscope website home page', caption: 'kidscope.ie, live and in active use', project: 'kidscope' },
      site: { url: 'https://kidscope.ie', pages: [{ img: '/evidence/kidscope.webp', w: 1400, h: 875, alt: 'The Kidscope website home page', label: 'Kidscope' }] },
      facets: [
        { label: 'My contribution', body: final('I build web content for a child health service, from referral forms to sleep guides, from requirements I gathered with clinical staff.') },
        { label: 'Impact on others', body: final('Parents who struggle with complex websites can find help more easily. An accessibility toolbar adds a dyslexia-friendly typeface, stronger contrast and read-aloud.') },
        { label: 'Impact on me', body: final('A page is finished when the person who needs it can use it, and that person is rarely a developer. I now start from them.') },
        { label: 'Skills gained', body: final('Requirements gathering, accessibility testing and explaining technical choices to people outside software.') },
      ],
    },
    {
      title: 'UL Rowing', when: 'University of Limerick Rowing Club', tags: ['Rowing', 'Sport', 'Teamwork'],
      // Drop a video at public/evidence/ul-rowing.mp4 (or .webm / .mov) and it shows here
      evidence: { video: '/evidence/ul-rowing', poster: '/evidence/ul-rowing-poster.webp', alt: 'Drone footage of Fionn rowing in a UL eight at sunrise', caption: 'Rowing in the UL eight at sunrise' },
      facets: [
        { label: 'My contribution', body: final('I row for the University of Limerick Rowing Club. In 2025 I represented Ireland at the Junior Home International.') },
        { label: 'Impact on others', body: final('In a crew, everyone depends on everyone else turning up and pulling their weight. I bring that reliability to every session.') },
        { label: 'Impact on me', body: final('Training 20 hours a week alongside my degree taught me to manage my time. I use that in every project I build.') },
        { label: 'Skills gained', body: final('Time management, teamwork, and planning and executing under pressure.') },
      ],
    },
    {
      title: 'Peer mentoring and StudyRight Ireland', when: 'Leaving Cert, and since January 2025', tags: ['Peer mentoring', 'Community project', 'Education'],
      evidence: { img: '/evidence/studyrightireland-1-home.webp', w: 1400, h: 873, alt: 'The StudyRight Ireland home page', caption: 'StudyRight Ireland, used in schools across Cork', project: 'studyrightireland' },
      site: { url: 'https://studyrightireland.com', pages: [
        { img: '/evidence/studyrightireland-1-home.webp', w: 1400, h: 873, alt: 'The StudyRight Ireland home page', label: 'Home' },
        { img: '/evidence/studyrightireland-2-stats.webp', w: 1400, h: 706, alt: 'StudyRight analytics: weekly goal, total effort, study streak and planned against actual study', label: 'Analytics' },
      ] },
      facets: [
        { label: 'My contribution', body: final('I guided classmates through Computer Science projects and shared notes on a site I hosted. StudyRight Ireland opens free study tools to far more students.') },
        { label: 'Impact on others', body: final('Students at five Cork schools have used StudyRight to track study and practise past questions.') },
        { label: 'Impact on me', body: final('Helping classmates showed me I love building things that help people. StudyRight Ireland grew out of that.') },
        { label: 'Skills gained', body: final('Explaining ideas clearly, web development, and running a live site.') },
      ],
    },
  ],
  more: [
    { img: '/evidence/rowing-ireland.webp', w: 1400, h: 940, alt: 'Fionn in a Rowing Ireland top holding an Irish flag beside a lake', caption: 'Junior Home International, 2025. Member of the University of Limerick Rowing Club.' },
    { img: '/evidence/leaving-cert-notes.webp', w: 1400, h: 876, alt: 'The Leaving Cert notes site', caption: 'The notes site I shared with classmates' },
    { img: '/evidence/prefects.webp', w: 984, h: 678, alt: 'The prefects photo from the school yearbook, with Fionn second from the right in the back row', caption: 'Elected School Prefect, 6th year. Second from the right, back row.' },
  ],
};

/* 6. How I Developed This Year: Situation, Learning, Application, Next Step */
export interface Development { title: string; kind: string; tags: string[]; required?: boolean; steps: Block[]; evidence: EvidenceItem }
export const slanLabels = ['Situation', 'Learning', 'Application', 'Next step'];
export const developed: Development[] = [
  {
    title: 'Assignment Toolkit', kind: 'Completion', tags: ['Academic', 'Research'], required: true,
    steps: [
      final('The Glucksman Library Assignment Toolkit: modules on finding and evaluating sources, search tools, referencing and writing, then a quiz. I scored 24 out of 28 (86%).'),
      final('A rubric shows exactly how the marks are allocated, so reading it first tells you what a good grade needs.'),
      final('I built this portfolio from the brief: one tab per heading, each checked against its word count.'),
      final('Learn the four I got wrong: phrase searching with quotation marks, web domains, the CRAAP test, and citation vs reference list vs bibliography.'),
    ],
    evidence: { img: '/evidence/assignment-toolkit.webp', w: 1400, h: 1933, alt: 'The Glucksman Library Assignment Toolkit with every module completed, and the toolkit quiz submitted on 12 December 2026 with a score of 24 out of 28', caption: 'Toolkit modules and quiz, 24 / 28' },
  },
  {
    title: 'CV and job-spec session', kind: 'Professional development', tags: ['Careers', 'CV'],
    steps: [
      final('A CareersLab session on reading job specs and writing a CV, using Stripe’s software engineer intern ad.'),
      final('Read ads like a recruiter, and write each project as an action, the stack and a result you can defend.'),
      final('My CV now says how RowVision is tested: pytest, Vitest and Playwright in GitHub Actions.'),
      final('Rate my languages honestly, and keep that list up to date.'),
    ],
    evidence: { caption: 'My notes from the session', file: 'careers-lab.md', notes: ['Read Ads like recruiters', 'You don\'t want to lie on the cv, only things you have experience in.', 'Action + stack/skill + Result you can defend', 'Dont just list tasks, show how well you did them'] },
  },
  {
    title: 'RowVision', kind: 'Technical project', tags: ['Python', 'TypeScript', 'Testing'],
    steps: [
      final('I built a desktop app that turns phone footage from a coaching launch into a breakdown of every stroke.'),
      final('Twice, a change passed every test and still made real clips worse. Passing tests and being right are different things.'),
      final('Every change to the measuring is now rerun on every real clip, and each result carries an accuracy rating.'),
      final('Detecting when footage is filmed from overhead, and switching to blade angle and reach measurements for it.'),
    ],
    evidence: { img: '/evidence/rowvision-1-results-overview.webp', w: 1400, h: 1214, alt: 'The RowVision results screen', caption: 'RowVision results', project: 'rowvision' },
  },
  {
    title: 'RowCoach', kind: 'Technical project', tags: ['Kotlin', 'Android', 'Sensors'],
    steps: [
      final('I built RowCoach, an Android app that takes the river’s current out of the split, for my own training at Castleconnell.'),
      final('Working with real sensor data: GPS, the phone’s accelerometer and live river gauge readings, in Kotlin and Jetpack Compose.'),
      final('I tested it the way I test RowVision: unit tests, screenshot tests and replays of real sessions.'),
      final('Testing it on the water, then building it further in a team with another ISE student.'),
    ],
    evidence: { img: '/evidence/rowcoach-1-title.webp', w: 1400, h: 788, alt: 'The RowCoach title slide', caption: 'RowCoach', project: 'rowcoach' },
  },
];

/* 7. Where Am I Going Next? */
export const next = {
  goals: [
    { title: 'Goal 1', name: final('Detect overhead footage in RowVision, and measure blade angles and reach from it.'), why: final('So RowVision works on more of the footage clubs actually film.'), actions: final('Build the overhead detector, test it on real overhead clips, and keep every existing test passing.'), target: final('June 2027') },
    { title: 'Goal 2', name: final('Build RowCoach in a team with another ISE student.'), why: final('My projects so far are solo. I want practice in code review and shared ownership.'), actions: final('Test it on the water at Castleconnell, then split the work through pull requests, each one reviewed by the other.'), target: final('April 2027') },
    { title: 'Goal 3', name: final('Get a residency at a small product company, like Tines.'), why: final('Small teams give interns ownership and range, which is what I want.'), actions: final('Tailor my CV to each ad, prepare STAR answers, and keep in touch with the contacts I made at Career Connect.'), target: final('Applications in 2027') },
    { title: 'Goal 4', name: final('Practise technical interviews every week.'), why: final('Tines’ paired interview judges how you think, not just how you code.'), actions: final('Solve one HackerRank problem a week, explaining my thinking out loud as I go.'), target: final('Weekly, through 2027') },
  ],
  reflections: [
    { label: 'How my professional identity has evolved', body: final('I started the module listing what I’d built. Now I think about what I could do for a company, and which kind of company suits me.') },
    { label: 'The impression I want to leave', body: final('Reliable, honest about what my software can and can’t do, and ambitious enough to ship it.') },
    { label: 'What still needs work', body: final('Advocating for myself, and working on a shared codebase in a team instead of on my own projects.') },
  ],
  // The brief asks for 5 to 10. Shown as links, and left out of the word count like captions.
  resources: [
    { kind: 'Book', title: 'Computer Systems: A Programmer’s Perspective, Bryant and O’Hallaron', href: 'https://csapp.cs.cmu.edu/', note: 'How caches, memory and the CPU really behave. It goes deeper on my Computer Organisation and Architecture modules.' },
    { kind: 'Podcast', title: 'Embedded.fm, Elecia and Christopher White', href: 'https://embedded.fm/', note: 'Embedded engineers on real hardware projects, for the embedded systems residency I’m aiming for.' },
    { kind: 'Book', title: 'Computer Vision: Algorithms and Applications, Richard Szeliski', href: 'https://szeliski.org/Book/', note: 'The theory behind what RowVision does, free online.' },
    { kind: 'Technical blog', title: 'LearnOpenCV', href: 'https://learnopencv.com/', note: 'Practical pose estimation and OpenCV tutorials, for RowVision’s overhead detection.' },
    { kind: 'Book', title: 'Designing Data-Intensive Applications, Martin Kleppmann', href: 'https://dataintensive.net/', note: 'How backends store and move data at scale, for StudyRight Ireland and the cloud work I want to do.' },
    { kind: 'Book', title: 'Unit Testing Principles, Practices, and Patterns, Vladimir Khorikov', href: 'https://www.manning.com/books/unit-testing', note: 'Writing tests that catch real bugs. RowVision taught me passing tests and being right are different things.' },
    { kind: 'Technical documentation', title: 'Android Developers: Sensors overview', href: 'https://developer.android.com/develop/sensors-and-location/sensors/sensors_overview', note: 'The accelerometer and GPS APIs RowCoach is built on.' },
    { kind: 'Industry newsletter', title: 'The Pragmatic Engineer, Gergely Orosz', href: 'https://newsletter.pragmaticengineer.com/', note: 'How tech companies really work, to help me choose between big companies and start-ups.' },
    { kind: 'Career development', title: 'Beyond Cracking the Coding Interview, McDowell, Mroczka, Lerner and Mamano', href: 'https://interviewing.io/blog/we-co-wrote-the-official-sequel-to-cracking-the-coding-interview-introducing-beyond-ctci', note: 'Technical interview practice for HackerRank and residency interviews.' },
    { kind: 'Academic resource', title: 'Cite it Right, Glucksman Library', href: 'https://libguides.ul.ie/citeitright', note: 'UL’s Harvard referencing guide, for the referencing questions I got wrong in the Assignment Toolkit.' },
  ],
};
