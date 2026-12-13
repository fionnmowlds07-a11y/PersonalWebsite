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
        { label: 'Why it matters to me', body: final('My rule for a CV is my rule for software: only claim what I could be asked about tomorrow. If I can’t defend it in an interview, it doesn’t go on the page.') },
        { label: 'How I work with others', body: final("If a teammate stops contributing, I'd warn them, give them a fair time to reply, then have the group document openly what was and wasn't done.") },
        { label: 'Where it takes me', body: final("RowVision says “not scored” rather than show a number it can't defend, and every result carries an accuracy rating. I want to build software people can trust.") },
      ],
    },
    {
      name: 'Respect',
      prompts: [
        { label: 'Why it matters to me', body: final('Respect starts with giving people my attention and hearing them out before I decide anything. Everyone I’ve worked with, from rowing coaches to clinical staff, knows something I don’t.') },
        { label: 'How I work with others', body: final("When a class drifted during a guest's talk, I'd be more attentive myself and ask a question, so the guest had someone to talk to.") },
        { label: 'Where it takes me', body: final('At Kidscope I listened to clinical staff before building anything. I want to keep working with people whose expertise differs from mine.') },
      ],
    },
    {
      name: 'Hard work',
      prompts: [
        { label: 'Why it matters to me', body: final('I wrote down a line from George F. Dierberger: “Luck is the residue of design.” The harder you work, the luckier you get. Rowing taught me the same: 20 hours of training a week is what shows up on race day.') },
        { label: 'How I work with others', body: final('Stuck on a bug as an intern, I’d research it, talk it through with colleagues, then ask a senior engineer privately.') },
        { label: 'Where it takes me', body: final('StudyRight Ireland has passed 780 commits, and RowVision has more than 900 automated tests. I want to bring that persistence to a residency.') },
      ],
    },
  ],
  teamwork: { img: '/evidence/hackathon/teamwork.webp', w: 1600, h: 1202, alt: 'Fionn and his teammates Jenna, Helena and Joseph working on laptops around a table at the Tines × ISE Hackathon', caption: 'Building Chimley with Jenna, Helena and Joseph at the Tines × ISE Hackathon' },
  leadership: { img: '/evidence/prefects.webp', w: 984, h: 678, alt: 'The prefects photo from the school yearbook, with Fionn second from the right in the back row', caption: 'Elected School Prefect in 6th year. Second from the right, back row.' },
  leadershipNote: final('My year voted me School Prefect in 6th year. That trust came from the same values: being honest, respecting people and putting in the work.'),
  alignment: final("Of the University of Limerick's values, mine sit closest to ethical, supportive, and ambitious and driven. Ethical is my honesty: RowVision won't show a number it can't defend. Supportive is five years of mentoring beginners at Shandon Boat Club's learn-to-row camps. Ambitious and driven is shipping three live projects alongside rowing for UL."),
  strengths: [
    { title: 'Asking before building', body: final('The Kidscope site came from requirements I gathered first. It is now live and in active use.') },
    { title: 'Testing what I build', body: final('RowVision has more than 900 automated tests in GitHub Actions, and every change to the measuring is rerun on real clips.') },
    { title: 'Working in a team', body: final('At the Tines × ISE Hackathon, four of us built Chimley in one day and won Most innovative.') },
    { title: 'Finishing and shipping', body: final('RowVision, StudyRight Ireland and Kidscope are all live, with real people using them.') },
    { title: 'Explaining technical work', body: final('I presented RowVision to coaches at Shandon Boat Club and Cork Boat Club, people outside software, by showing the problem before the solution.') },
    { title: 'Managing my time', body: final('I train 20 hours a week with the University of Limerick Boat Club alongside my degree, StudyRight Ireland, Kidscope and part-time IT support.') },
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
      'Help other people as well as asking for help',
    ],
    photos: [
      { img: '/evidence/talks/eoin-problems-pivots-profits.webp', w: 1400, h: 1050, alt: "Eoin O'Brien presenting his title slide, Problems, Pivots, Profits: 10 Years of Starting Things", caption: 'Problems, Pivots, Profits' },
    ],
    prompts: prompts(
      final('Eoin co-founded Tracworx, which pivoted from tracking patients to tracking supply-chain assets, and is now building Stokka. Adaptability is a huge skill: when you see a gap in the market, you can reshape the hardware from an old project into a new one.'),
      final('One company and one set of hardware, in two completely different markets. A pivot didn’t mean starting again from nothing.'),
      final('Old software systems aren’t dead ends. With the skills we’re learning in ISE, we can look at old systems, update them and build new companies out of them.'),
      final('Chimley reused WhatsApp and Messenger instead of building a new app, which is the same idea: build on what people already use. The talk also gave me an idea of my own: a wristband alert for lone workers.'),
    ),
  },
  {
    id: 'ise-students', name: 'Óran Fleming and Ciaran Lynch', topic: 'Large-company vs start-up residencies', meta: final('ISE students. 18 November 2026'),
    notes: [
      'Bigger companies = larger codebases = less exposure to developmental skills',
      'As well as big companies on your CV, go to a smaller start-up for developmental skills',
      "Don't just think about the salary for residencies",
      'You get a return offer through being a reliable teammate, not trying to reinvent the wheel',
      'A breadth of different companies looks better on your portfolio than just big companies',
      'They are looking for not what you have done, but what you could do for them',
    ],
    photos: [
      { img: '/evidence/talks/ise-students-journey.webp', w: 1400, h: 1050, alt: 'Óran Fleming and Ciaran Lynch presenting in front of a slide titled The ISE Journey', caption: 'The ISE Journey' },
    ],
    prompts: prompts(
      final('Big companies mean big codebases and less exposure to developmental skills. As well as big names on your CV, go to a smaller start-up. Breadth beats a list of big names, and in software engineering a jack of all trades is an advantage.'),
      final('Salary shouldn’t be what decides a residency. Companies look at what you could do for them, not just what you have done.'),
      final('Get stuck into a company you’re not interested in, and don’t go niche too quickly. RowVision is a niche, so this made me think about range.'),
      final('I’ve built a desktop app, an Android app, websites and a Linux tool. A start-up residency would keep that range. In every residency I’ll help teammates as well as ask for help, because a return offer comes from being a reliable teammate, not from reinventing the wheel.'),
    ),
  },
  {
    id: 'george', name: 'George F. Dierberger', topic: 'Innovation', meta: final('18 November 2026'),
    notes: [
      'Is it real, can you win, and is it worth it?',
      'Lessons learned: underestimating the competitive field',
      'You have to be comfortable with risk',
      '“Luck is the residue of design”: the harder you work, the luckier you get',
      '95% incremental change, 3-4% semi-radical, 1% radical',
      'You need to be both a radical thinker and a communal thinker',
    ],
    photos: [
      { img: '/evidence/talks/george-title.webp', w: 1400, h: 1050, alt: 'George Dierberger beside his title slide, How to do Everything right and still fail', caption: 'How to do everything right and still fail' },
      { img: '/evidence/talks/george-creators-believe.webp', w: 1050, h: 1400, alt: 'George Dierberger pointing to a student in front of a slide titled Step 1: Creators Believe', caption: 'Step 1: creators believe' },
      { img: '/evidence/talks/george-new-product-process.webp', w: 1054, h: 1400, alt: 'A slide titled 3M New Product Process on the classroom screen', caption: 'The 3M new product process' },
      { img: '/evidence/talks/george-lessons-learned.webp', w: 1054, h: 1400, alt: 'A slide titled Lessons Learned: Why we failed', caption: 'Lessons learned: why we failed' },
    ],
    prompts: prompts(
      final('George sorted change into three kinds. About 95% is incremental: colour, size or speed. 3 to 4% is semi-radical, like electric cars. Only 1% is radical enough to change how customers behave. His test for any idea: is it real, can you win, and is it worth it?'),
      final('Big companies reward mediocrity, because it carries less risk. One of his own lessons learned was underestimating the competitive field.'),
      final('You have to be comfortable with risk, familiar with failure, and able to defend your own ideas powerfully. You need to be both a radical thinker and a communal thinker.'),
      final('RowCoach passes “is it real?”. “Can you win?” is harder, so I’ll size up the competition first, since underestimating it was where he went wrong. “Luck is the residue of design” is now one of my values.'),
    ),
  },
  {
    id: 'gillian', name: 'Gillian Place', topic: 'Where software can take you', meta: final('25 November 2026'),
    notes: [
      "You don't know what you don't like until you try it",
      'Teamwork is the most important skill as a software engineer',
      'You can build something right, but did you build the right thing?',
      'Record and display your achievements: “you are remarkable”',
      'Everything in life is a project: scope → time → cost → quality',
      'Surround yourself with good role models, mentors and sponsors',
    ],
    photos: [
      { img: '/evidence/talks/gillian-project-triangle.webp', w: 1400, h: 1054, alt: 'The project management triangle slide on the classroom screen', caption: 'The project management triangle' },
      { img: '/evidence/talks/gillian-tower-build.webp', w: 1050, h: 1400, alt: 'Fionn and teammates building a tower from spaghetti and marshmallows', caption: 'Building our tower' },
      { img: '/evidence/talks/gillian-tower-team.webp', w: 1050, h: 1400, alt: 'Fionn and four teammates standing behind their finished tower', caption: 'Our team and the finished tower' },
    ],
    prompts: prompts(
      final('Software reaches every industry, even saving lives in healthcare. Everybody uses software, so every company wants software engineers. Teamwork is the most important skill, and everything in life is a project: scope, time, cost and quality.'),
      final('She loves maths and didn’t know she’d love aeronautics and healthcare until she tried them. You don’t know what you don’t like until you try it.'),
      final('“No one is coming to save you”: I have to advocate for myself and prove myself. She also said to surround yourself with good role models, mentors and sponsors.'),
      final('“Did you build the right thing?” is why I asked Kidscope’s clinical staff what they needed first. I’ll try industries I know nothing about before ruling them out, and keep a record of what I achieve. This portfolio is part of that.'),
    ),
  },
  {
    id: 'tines-grads', name: "Conor Callanan and Eoghan O'Mahony", topic: 'Past ISE students on working at Tines', meta: final('Tines × ISE Hackathon. 2 December 2026'),
    notes: [
      'The engineering org is very small: a lot of ownership, even as an intern',
      'Encouraged to do all three: engineering, design and product',
      'Interns ship code that customers use; your impact is seen',
      'One of the best things: using the tools they built in Tines, full circle',
      'Massive support on being encouraged to ask questions',
    ],
    photos: [
      { img: '/evidence/talks/tines-story.webp', w: 1400, h: 1054, alt: 'A slide titled The Tines story on the classroom screen', caption: 'The Tines story' },
    ],
    prompts: prompts(
      final('Tines’ engineering org is small, so interns get real ownership and ship code customers use. One of the best parts is using the tools they built in Tines themselves: full circle.'),
      final('How much responsibility interns are trusted with, and how much support they get to take it on and to ask questions.'),
      final('Doing engineering, design and product, not just engineering. An engineer at Tines is encouraged to keep learning across all three.'),
      final('That’s how I work on RowVision: I design, build and ship it to real rowers. I want a residency at a company like Tines: one that ships fast and trusts its interns with real work.'),
    ),
  },
  {
    id: 'tines-engineers', name: 'Seamus Dillon and Nico', topic: 'Engineering manager and software engineer at Tines', meta: final('Tines × ISE Hackathon. 2 December 2026'),
    notes: [
      'Work agile, ship fast and iterate often',
      'The ask for an intern is to work as an engineer: you are treated as one',
      'Judging how you think, not so much how you code',
      'Deeply understand the systems you have built and the decisions you made',
      "What is built must meet high security and trust standards or it won't be deployed",
      'Show your interest in the interview; your purpose is to learn',
    ],
    photos: [
      { img: '/evidence/talks/tines-engineers-call.webp', w: 1400, h: 1054, alt: 'Two Tines engineers on a Teams call shown on the classroom screen', caption: 'The Teams call with Tines engineers' },
    ],
    prompts: prompts(
      final('Ship fast and iterate often, with feedback at the core. Nothing is deployed unless it meets high security and trust standards. Interns are treated as engineers, not as interns, and build real features.'),
      final('Around 30 features shipped a month on the Tines story product.'),
      final('The paired technical interview judges how you think and break down problems, not so much how you code. How well you understand what you’ve built matters more than how many things you’ve built.'),
      final('In Hardware Inspector we checked our JVM cache measurements against Linux. Before I apply, I want to be able to explain every decision in RowVision and StudyRight Ireland: why we built things, not just what.'),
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
      final('Shannonside Capital builds AI systems to speed up human investment research, and the whole firm, residency included, is remote first. Most industries are like restaurants: nothing unique, so returns decay. Pick an industry with a high return on capital.'),
      final('Launching any business costs around 10% in opportunity cost: could my money do better placed somewhere else?'),
      final('Thinking like an investor about which industry to build in, not just about what to build.'),
      final('What makes StudyRight Ireland different? Answers marked against SEC marking schemes, not just past papers. If I start another company, I’ll choose the industry as carefully as the product.'),
    ),
  },
];

export const othersSummary = final('Across these seven talks, three ideas kept coming back. Ownership beats a big name: Eoin and the ISE students pointed me towards start-ups for range, and both Tines talks showed a company that ships fast and trusts its interns with real work. Build the right thing: Gillian’s question and George’s “is it real, can you win, is it worth it?” are now how I test my own projects. And understand what you build: Tines judges how you think, and Brian asked what makes a company different. Together they shaped my plan: a residency where interns are trusted with real work, and projects I can explain in depth.');

/* 4. Professional & Industry */
export const industry = {
  steps: [
    { label: 'before', title: 'What I expected', body: final('It was my first hackathon, so I expected a coding challenge in random teams under time pressure, not a creative environment. I’d never heard of Tines. I wanted to see if I’d like them for a residency, and to meet their engineers.') },
    { label: 'during', title: 'What I learned', body: final('Tines interns get freedom, responsibility and the trust to ship good products. That matches how I see myself working, so I now want a company that ships fast and trusts its interns with responsibility and range.') },
    { label: 'during', title: 'What stood out', body: final('I asked Conor and Eoghan how they built trust as new engineers. Their answer: trust your own skills. Trust comes once people see you’re reliable, competent and a good teammate.') },
    { label: 'after', title: 'What I will do', body: final('I connected with Conor and Eoghan on LinkedIn, and I’d definitely apply to Tines. At my Hilt interview on 9 December, the hackathon was my teamwork answer, and it went really well.') },
  ],
  photos: [
    { img: '/evidence/talks/tines-story.webp', w: 1400, h: 1054, alt: 'A slide titled The Tines story on the classroom screen', caption: 'Conor and Eoghan on the Tines story' },
    { img: '/evidence/talks/tines-engineers-call.webp', w: 1400, h: 1054, alt: 'Two Tines engineers on a Teams call shown on the classroom screen', caption: 'Our Teams call with Tines engineers Seamus Dillon and Nico' },
    { img: '/evidence/hackathon/teamwork.webp', w: 1600, h: 1202, alt: 'Fionn and his teammates working on laptops around a table at the hackathon', caption: 'Building Chimley that afternoon' },
  ] as EvidenceItem[],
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
  hilt: {
    title: 'Hilt: interview preparation with Sinead English', when: 'Career Connect: talk 30 November, my interview 9 December 2026', tags: ['Career Connect', 'Interviews', 'STAR(R)'],
    evidence: { img: '/evidence/talks/hilt-star-method.webp', w: 1210, h: 589, alt: 'A slide titled Use the STAR(R) method: Situation, Task, Action, Result and Reflection', caption: 'The STAR(R) method from Sinead’s slides' },
    facets: [
      { label: 'What I learned', body: final('Sinead English, founder of the people consulting business Hilt, showed us how to prepare for residency interviews. Answer “tell me about yourself” in blocks: education, work experience, skills, then a strong finish on why this company. Answer the rest with STAR(R): situation, task, action, result, and a reflection ready for follow-up questions.') },
      { label: 'What stood out', body: final('All work experience is relevant. Running a bar alone on Cork Harbour Cruises counts as much as code. And finish strong: why this residency, not just any.') },
      { label: 'My Hilt interview', body: final('In my interview with Hilt on 9 December, Chimley was my teamwork answer: four of us, one day, one award. It went really well.') },
      { label: 'What I will do', body: final('I have written STAR(R) answers for teamwork and communication. Before the residency rounds in January, I will prepare a real reason for every company I apply to.') },
    ],
  } as Activity,
  linkedin: {
    title: 'LinkedIn workshop with Michelle Gallagher', when: '4 November 2026', tags: ['LinkedIn', 'Professional branding', 'Networking'],
    evidence: { img: '/evidence/talks/michelle-workshop.webp', w: 1400, h: 1050, alt: 'Michelle Gallagher presenting a slide titled What we will cover: build, connect, contribute, protect', caption: 'Build, connect, contribute, protect' },
    gallery: [
      { img: '/evidence/talks/michelle-linkedin-room.webp', w: 1400, h: 1050, alt: 'A full classroom of ISE students watching Michelle Gallagher present LinkedIn for ISE Students', caption: 'LinkedIn for ISE students' },
    ],
    facets: [
      { label: 'The workshop', body: final('Michelle Gallagher showed us how to build a professional LinkedIn: build your profile, connect with people, contribute, and protect your reputation. Start small, be accurate, be yourself, and build steadily.') },
      { label: 'What I did next', body: final('I created my LinkedIn account that same day, and the first person I messaged was Brendan Tuohy.') },
    ],
  } as Activity,
  brendan: {
    phone: true,
    title: 'Connecting with Brendan Tuohy, Chair of EirGrid', when: 'LinkedIn, 4 November 2026', tags: ['Networking', 'LinkedIn', 'Energy'],
    evidence: { img: '/evidence/linkedin/brendan-tuohy.webp', w: 1008, h: 1520, alt: 'A LinkedIn conversation in which Fionn asks Brendan Tuohy to connect, tells him about the ISE course, and Brendan replies: Stay enthusiastic and push the boundaries', caption: 'Our LinkedIn conversation, 4 November 2026' },
    facets: [
      { label: 'How we met', body: final('I met Brendan Tuohy, Chair of EirGrid and former Secretary General of the Department of Communications, Energy and Natural Resources, when I went with my dad to a maritime event in Ringaskiddy.') },
      { label: 'What it taught me', body: final('The power of networking. One conversation at an event gave me a direct line to an industry leader who chairs EirGrid, MaREI and TILDA and once led a government department. His advice to me, “Stay enthusiastic and push the boundaries”, is something I now hold myself to.') },
      { label: 'Why it matters', body: final('Brendan sees across energy, research and government. As I look for residencies, a contact with that view can point me to people and opportunities I would never find through job ads.') },
      { label: 'What I will do', body: final('Go to more industry events, follow up on LinkedIn the same day, and keep Brendan updated as I start my residencies.') },
    ],
  } as Activity,
  whop: {
    title: 'Whop hackathon, where RowVision started', when: 'Whop hackathon, 3 November 2026', tags: ['Hackathon', 'RowVision', 'Pitching'],
    evidence: { img: '/evidence/whop/whop-hackathon.webp', w: 1316, h: 502, alt: 'The ISE class waving at the camera at the Whop hackathon, with a Whop t-shirt reading Building cool sh*t with my friends in the foreground', caption: 'The class at the Whop hackathon', project: 'rowvision' },
    facets: [
      { label: 'My contribution', body: final('I designed a home page for RowVision with Whop. That page is what sparked the idea for RowVision.') },
      { label: 'What I learned', body: final('Seeing the home page made the idea feel real, before I had written any of the app.') },
      { label: 'Where it led', body: final('RowVision is now a desktop app with more than 900 automated tests, which I have presented to coaches at Shandon Boat Club and Cork Boat Club.') },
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
  // phone: shows the evidence as a tall phone screenshot in a phone frame, at its own aspect ratio
  phone?: boolean;
  // portrait: shows a tall photo of a person in the site's portrait frame, in a narrow column
  portrait?: boolean;
  // aside: a second photo pinned off to the right, with a hand-drawn arrow and a short note pointing at it
  aside?: Shot & { note: string };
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
          { name: 'Louise O’Rahilly', role: 'Club captain', club: 'Shandon Boat Club', quote: 'Hey, thanks a million for coming down and showing me your app, it’s very cool, has great potential to help rowers get insight into their stroke' },
          { name: 'Junior women’s rower', role: 'Cork Boat Club', club: 'Blackrock Road, Cork', quote: 'Seeing my stroke measured made it so much easier to understand what my coach keeps telling me.' },
        ],
      },
      facets: [
        { label: 'My contribution', body: final('I drove from UL to Cork to present RowVision to Shandon Boat Club and Cork Boat Club. I first showed Ross O’Donovan, Shandon’s junior men’s coach, how hard it is to judge angles by eye from a video, then ran RowVision on the laptop so he could see it measure them. I also showed it to Louise O’Rahilly, the club captain, and to rowers at Cork Boat Club.') },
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
      title: 'University of Limerick Boat Club', when: 'Rowing for UL', tags: ['Rowing', 'Sport', 'Teamwork'],
      // Drop a video at public/evidence/ul-rowing.mp4 (or .webm / .mov) and it shows here
      evidence: { video: '/evidence/ul-rowing', poster: '/evidence/ul-rowing-poster.webp', alt: 'Drone footage of Fionn rowing in a UL eight at sunrise', caption: 'Rowing in the UL eight at sunrise' },
      facets: [
        { label: 'My contribution', body: final('I row for the University of Limerick Boat Club. In 2025 I represented Ireland at the Junior Home International.') },
        { label: 'Impact on others', body: final('In a crew, everyone depends on everyone else turning up and pulling their weight. I bring that reliability to every session.') },
        { label: 'Impact on me', body: final('Training 20 hours a week alongside my degree taught me to manage my time. I use that in every project I build.') },
        { label: 'Skills gained', body: final('Time management, teamwork, and planning and executing under pressure.') },
      ],
    },
    {
      aside: { img: '/evidence/leaving-cert-notes.webp', w: 1400, h: 876, alt: 'The Leaving Cert notes site Fionn shared with classmates, with Physics, Leaving Cert PE and Computer Science', caption: 'The notes site I shared with classmates', note: 'where it started' },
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
    {
      portrait: true,
      title: 'Volunteer coach, Shandon Boat Club', when: 'Learn-to-row summer camps, five years running', tags: ['Volunteering', 'Coaching', 'Rowing'],
      aside: { img: '/evidence/shandon/ireland-junior-four.webp', w: 1400, h: 933, alt: 'Fionn at stroke, nearest the camera, in the Ireland junior men’s four, in green Rowing Ireland kit', caption: 'Stroking the Ireland junior men’s four, 2025', note: 'me, at stroke' },
      evidence: { img: '/evidence/shandon/shandon-coach.webp', w: 471, h: 1145, alt: 'Fionn in Shandon Boat Club rowing gear, arms folded and smiling', caption: 'In my Shandon Boat Club gear' },
      facets: [
        { label: 'My contribution', body: final('I volunteer as a coach at Shandon Boat Club’s learn-to-row summer camps whenever I can, and have done for five years. I take the new rowers out on the water, teach them the technique of rowing step by step, and show them how fun rowing can be.') },
        { label: 'Impact on others', body: final('Beginners learn the stroke from someone who has stroked an Ireland crew and still races, so they pick up good habits from the start. For many of them, a learn-to-row camp is their first taste of the sport.') },
        { label: 'Impact on me', body: final('Teaching a beginner means breaking the stroke into simple steps they can feel, and being patient when it doesn’t click straight away. It is the same skill I use when I explain RowVision to coaches.') },
        { label: 'Skills gained', body: final('Coaching, patience, leadership, explaining technique simply, and keeping beginners safe on the water.') },
      ],
    },
  ],
  // Left empty: the flag and prefect photos are already on About me and Learn more, and the notes site sits with Peer mentoring
  more: [],
};

/* 6. How I Developed This Year: Situation, Learning, Application, Next Step */
export interface Development { title: string; kind: string; tags: string[]; required?: boolean; steps: Block[]; evidence: EvidenceItem }
export const slanLabels = ['Situation', 'Learning', 'Application', 'Next step'];
export const developed: Development[] = [
  {
    title: 'Assignment Toolkit', kind: 'Library skills', tags: ['Academic', 'Research'], required: true,
    steps: [
      final('The Glucksman Library Assignment Toolkit: modules on finding and evaluating sources, search tools, referencing and writing, then a quiz. I completed all 67 topics across the seven modules, and scored 24 out of 28 (86%) on the quiz.'),
      final('A rubric shows exactly how the marks are allocated, so reading it first tells you what a good grade needs.'),
      final('I built this portfolio from the brief: one tab per heading, each checked against its word count.'),
      final('Learn the four I got wrong: phrase searching with quotation marks, web domains, the CRAAP test, and citation vs reference list vs bibliography.'),
    ],
    evidence: { img: '/evidence/assignment-toolkit-quiz.webp', w: 1400, h: 675, alt: 'The Library Assignment Toolkit Quiz, submitted on 12 December 2026, with an attempt score of 24 out of 28, 85.71%', caption: 'Toolkit quiz, 24 / 28' },
  },
  {
    title: 'CV and job-spec session', kind: 'Professional development', tags: ['Careers', 'CV'],
    steps: [
      final('A CareersLab session on reading job specs and writing a CV, using Stripe’s software engineer intern ad.'),
      final('Read ads like a recruiter, and write each project as an action, the stack and a result you can defend.'),
      final('My CV now says how RowVision is tested: pytest, Vitest and Playwright in GitHub Actions. Each project is written as an action, the stack and a result.'),
      final('Rate my languages honestly, and keep that list up to date.'),
    ],
    evidence: { caption: 'My notes from the session', file: 'careers-lab.md', notes: ['Read Ads like recruiters', 'You don\'t want to lie on the cv, only things you have experience in.', 'Action + stack/skill + Result you can defend', 'Dont just list tasks, show how well you did them'] },
  },
  {
    title: 'RowVision', kind: 'Technical project', tags: ['Python', 'TypeScript', 'Testing'],
    steps: [
      final('I built a desktop app that turns phone footage from a coaching launch into a breakdown of every stroke: body angle, knee, elbow and stroke rate.'),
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
  {
    title: 'Hardware Inspector', kind: 'Team project', tags: ['Java', 'Linux', 'Multithreading'],
    steps: [
      final('A team project for Computer Architecture: a Java tool that reads a Linux machine’s hardware from /proc and /sys and measures its caches from inside the JVM. Four of us worked on feature branches with pull requests.'),
      final('I wrote the PCI and USB scanning and the parallel benchmark. Each thread works out its own rows of the matrix, so no two threads write to the same place and no locks are needed.'),
      final('The benchmark runs on 1 to 16 threads and prints the measured speedup next to what Amdahl’s law predicts. We checked our cache measurements against what Linux reports.'),
      final('More work in a shared codebase. RowCoach with another ISE student is my next team project.'),
    ],
    evidence: { img: '/evidence/hardware-inspector-1-cache-measurements.webp', w: 1400, h: 1327, alt: 'Hardware Inspector cache measurements in the terminal', caption: 'Hardware Inspector cache measurements', project: 'hardware-inspector' },
  },
  {
    title: 'Running StudyRight Ireland like a team', kind: 'Professional practice', tags: ['CI', 'Testing', 'Pull requests'],
    steps: [
      final('StudyRight Ireland started as a solo project. Once schools were using it, one bad change could break the site for students mid-study.'),
      final('Every change now starts as an issue with a user story, gets its own branch and goes through a pull request. The main branch is protected, so nothing merges until CI passes.'),
      final('CI runs ESLint, Playwright tests on a desktop and a phone with accessibility scans, and rebuilds the database from its migrations to test it. Merging deploys to the live site.'),
      final('Finishing the upgrade to the AI corrector, started on 1 December 2026, behind the same tests.'),
    ],
    evidence: { img: '/evidence/studyrightireland-1-title.webp', w: 1400, h: 788, alt: 'The StudyRight Ireland title slide', caption: 'StudyRight Ireland', project: 'studyrightireland' },
  },
];

/* 7. Where Am I Going Next? */
export const next = {
  goals: [
    { title: 'Goal 1', name: final('Detect overhead footage in RowVision, and measure blade angles and reach from it.'), why: final('So RowVision works on more of the footage clubs actually film. Today it only scores side-on footage, up to 60° off, and gives filming advice for everything else.'), actions: final('Build the overhead detector, test it on real overhead clips, keep all 900+ tests passing, and rerun every real clip before each change is kept.'), target: final('June 2027') },
    { title: 'Goal 2', name: final('Build RowCoach in a team with another ISE student.'), why: final('My projects so far are mostly solo. I want practice in code review and shared ownership. RowCoach is covered by unit tests, screenshot tests and replays of real sessions, but it hasn’t been tested on the water yet.'), actions: final('Test it on the water at Castleconnell, then split the work through pull requests, each one reviewed by the other.'), target: final('April 2027') },
    { title: 'Goal 3', name: final('Get a residency at a company that ships fast and trusts its interns, like Tines.'), why: final('I learn most when I own real work, and companies like Tines treat interns as engineers. Eoin and the ISE students also showed me why range matters more than a big name.'), actions: final('Tailor my CV to each ad, use the STAR(R) answers I prepared after Hilt, have a real reason for each company, and keep in touch with Conor, Eoghan and Brendan Tuohy.'), target: final('Residency rounds, January 2027') },
    { title: 'Goal 4', name: final('Practise technical interviews every week.'), why: final('Tines’ paired interview judges how you think, not just how you code.'), actions: final('Solve one HackerRank problem a week, explaining my thinking out loud as I go, and be ready to explain every decision in RowVision and StudyRight Ireland.'), target: final('Weekly, through 2027') },
    { title: 'Goal 5', name: final('Finish upgrading StudyRight Ireland’s AI corrector.'), why: final('Students rely on it to mark their answers against the SEC marking schemes. It has to be right before the June exams.'), actions: final('Load the marking schemes for every subject, so it only says “marked against the official scheme” when that is true, and ship every change behind the same CI tests.'), target: final('Before the June 2027 Leaving Cert') },
    { title: 'Goal 6', name: final('Get RowVision into more Irish rowing clubs.'), why: final('Presenting in Cork showed me coaches see the value once they see their own crews measured.'), actions: final('Present it to more clubs the way I did at Shandon and Cork Boat Club: the problem first, then RowVision on their own footage.'), target: final('The 2027 regatta season') },
  ],
  reflections: [
    { label: 'How my professional identity has evolved', body: final('I started the module listing what I’d built. Now I think about what I could do for a company, and which kind of company suits me.') },
    { label: 'The impression I want to leave', body: final('Reliable, honest about what my software can and can’t do, and ambitious enough to ship it.') },
    { label: 'The thread through my projects', body: final('Every project I’ve built started with a real person’s problem: my own stroke, Leaving Cert students, a clinic’s parents and a food bank coordinator. That is the thread I want to follow into my residencies.') },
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

/* Declaration of Generative AI and AI-assisted technologies, required by the brief */
export const aiDeclaration = [
  { label: 'My work', body: final('The material on this site is mine. The reflections, values, goals, talk notes, photos and projects come from my own notes and experiences. I made the design choices for the website and critiqued its code.') },
  { label: 'Tool used', body: final('Claude, by Anthropic, used through Claude Code.') },
  { label: 'Why I used it', body: final('Claude assisted in coding the website: building the pages, layout and interactive features to my design choices. It also helped fix my grammar and expand some reflections from my own notes.') },
  { label: 'How I checked it', body: final('I reviewed every page, rewrote anything that wasn’t in my own words, and checked every fact against my notes, photos and projects.') },
  { label: 'Records', body: final('I have kept my prompts and Claude’s responses, as the brief asks, and can share them on request.') },
];
