// The words, shared by both versions so only the design differs. Every figure comes from the data files.
import study from '../data/stage/study.json' with { type: 'json' };
import hardware from '../data/stage/hardware.json' with { type: 'json' };
import github from '../data/github.json' with { type: 'json' };

export const questions = study.reduce((n, s) => n + s.higher + s.ordinary, 0);
const ns = hardware.latency.map((l) => l.ns);
export const slower = Math.round(Math.max(...ns) / Math.min(...ns));
export const contributions = github.days.reduce((n, d) => n + d.count, 0);
// The bank lists 13,906, but the count shifts with how duplicates are treated, so the words stay on the safe side
export const atLeast = '13,800';
const thousands = (n: number) => n.toLocaleString('en-IE');

export const copy = {
  rowvision: { title: 'You can’t see yourself row.', text: 'RowVision turns phone footage from the coaching launch into a breakdown of every stroke, for every rower in the boat. This is my own pair, measured in every frame. I designed and built all of it, and rowers around Ireland use it.', link: ['rowvision.app', 'https://rowvision.app'] },
  study: { title: `Over ${atLeast} exam questions, sorted by topic.`, text: 'StudyRight Ireland is a study platform for the Leaving Cert, free to start. Students log their hours and drill past questions one topic at a time. I founded it, and it’s used in five Cork schools.', link: ['studyrightireland.com', 'https://studyrightireland.com'] },
  rowcoach: { title: 'Take the river out of the split.', text: 'On a river, GPS makes you look fast going down and slow coming back up. RowCoach is my Android app that takes the current away, so the two can be compared. It’s tested with replays of real sessions.', link: ['Code on GitHub', 'https://github.com/fionnmowlds07-a11y/Neutral-split-phone-app'] },
  chimley: { title: 'Three apps, one person, counted once.', text: 'Food bank volunteers reply wherever suits them: WhatsApp, Messenger or a tick on the whiteboard. Chimley puts every reply on one rota. Four of us built it in a day. I built the Messenger side and the coordinator’s dashboard.', award: 'Most innovative, Tines × ISE Hackathon 2026' },
  hardware: { title: `Memory is ${slower} times slower than cache.`, text: 'Hardware Inspector is a Java tool that reads what’s inside a Linux machine and measures it. Four of us built it. I wrote the PCI and USB scanning, the parallel benchmark, the memory report and the HTML report. A teammate’s cache test took these readings on my laptop.' },
  kidscope: { title: 'This one stays still.', text: 'Most people visiting Kidscope are parents on their phones, so the site is plain, quick and calm. I built it as a volunteer for a children’s clinic in Cork, with an accessibility toolbar on every page.', link: ['kidscope.ie', 'https://kidscope.ie'] },
  about: { title: 'I row, and I build things people use.', text: 'I’m studying Immersive Software Engineering at the University of Limerick, from Cork. I rowed for Ireland at the 2025 Junior Home International, helped coach beginners at Shandon Boat Club five years running, and now row for UL.', year: `${thousands(contributions)} GitHub contributions in a year` },
  contact: { title: 'Available from summer 2027.', text: 'I’m looking for residencies. Email is the quickest way to reach me.' },
};
export const jobs = [
  ['IT Support Officer', 'CJM Maritime Consultancy, Cork', 'Since October 2025'],
  ['Volunteer Web Developer', 'Kidscope, HSE South West', 'Since August 2026'],
  ['Founder', 'StudyRight Ireland', 'Since January 2025'],
  ['Crew Assistant', 'Cork Harbour Cruises', '2022 to 2026'],
];
export const links = { email: 'mailto:fionnmowlds07@gmail.com', linkedin: 'https://www.linkedin.com/in/fionnmowlds/', github: 'https://github.com/fionnmowlds07-a11y' };
