// Every word in the walkthroughs, one list per project. The first chapter is the opening picture with the name on it.
// tone is the colour of the room and of the words. len is how many screens of scrolling a chapter lasts.
import type { Project } from '../projects';
export interface Chapter { name: string; title?: string; text?: string[]; len: number; side?: 'left' | 'right' | 'top' | 'low'; tone: [string, string]; link?: boolean; /** when in the chapter its words arrive, 0.08 unless something has to get out of the way first */ from?: number }
const own = (p: Project) => p.text;
/** The showroom's ground and text */
const PLAIN: [string, string] = ['#070808', '#f3f5f3'];
/** RowVision's own */
const BLACK: [string, string] = ['#070b09', '#ffffff'];
export const chapters: Record<string, (p: Project) => Chapter[]> = {
  rowvision: (p) => [
    { name: 'Start', len: 0.9, tone: BLACK },
    { name: 'Why', title: p.line, text: [own(p)], len: 1.1, side: 'left', tone: BLACK, link: true },
    { name: 'Joints', title: 'Every frame gets measured.', from: 0.25, text: ['It finds everyone in the picture, then places 17 joints on each of them. Whoever moves with a stroke rhythm is a rower, so the cox and the coach are left out.', 'From the joints it works out your knee, your back and your elbow.'], len: 2.4, side: 'left', tone: BLACK },
    { name: 'Stroke', title: 'Scroll to row it.', text: ['Every catch and finish is marked, with the drive and the recovery between them. Knee, body and elbow angles are read all the way through.'], len: 2.4, side: 'left', tone: BLACK },
    { name: 'Score', title: 'Then it tells you what’s off.', text: ['This is a RowVision report on my own rowing. Body angle, layback, legs before body and rhythm are scored against targets, which come from my reading of 130 studies. A coach can move them.', 'Knees are shown but never scored, because they’re the hardest to read.'], len: 2.3, from: 0.14, side: 'right', tone: BLACK },
    { name: 'Boats', title: 'From a single to an eight.', from: 0.05, text: ['Tap yourself once and say your seat. It finds the rest of the crew from there. Measure just you or everyone, sweep or sculling, coxed or not.'], len: 2.2, side: 'left', tone: BLACK },
    { name: 'Angle', title: 'It says when not to believe it.', from: 0.05, text: ['Side-on footage is measured as filmed. Past 25° off, the angles are corrected. Past 60°, there’s no score at all. Every result carries an accuracy rating.'], len: 2.4, side: 'left', tone: BLACK },
    { name: 'Crew', title: 'See who moves first.', from: 0.05, text: ['Legs, then back, then arms. Every rower goes on one clock, and each is timed against the rower they follow. This is a sample crew.'], len: 1.7, side: 'top', tone: BLACK },
    { name: 'Report', title: 'Print it for the coach.', text: ['Every catch and finish as a photo, or the whole crew on one statistics sheet. The crew on the sheet is a sample.'], len: 1.9, side: 'left', tone: BLACK },
    { name: 'Runs', title: 'It runs on your own computer.', text: ['Free for Windows and Linux. The video never leaves your machine.'], len: 1.3, side: 'top', tone: BLACK, link: true },
  ],
  studyrightireland: (p) => [
    { name: 'Start', len: 1, side: 'left', tone: ['#d9c79d', '#1a1c22'] },
    { name: 'Topics', title: p.line, from: 0.12, text: [p.text], len: 1.8, side: 'left', tone: PLAIN, link: true },
    { name: 'Question', title: 'Pick a topic, get a real question.', from: 0.12, text: ['Studying DNA tonight? You only see DNA questions, from papers going back to 2010.', 'When you’ve done them all, it writes new ones in the same style.'], len: 1.5, side: 'left', tone: PLAIN },
    { name: 'Marking', title: 'Then it marks your answer.', from: 0.12, text: ['Type it, or take a photo of your copybook. It reads the real marking scheme first, then shows where every mark came from and what to fix.'], len: 2, side: 'left', tone: PLAIN },
    { name: 'Rules', title: 'Every subject is marked its own way.', from: 0.06, text: ['So it loads the right rules before it starts. In Maths, the working gets marks even when the answer is wrong.'], len: 1.9, side: 'left', tone: PLAIN },
    { name: 'Timer', title: 'Start the clock.', from: 0.06, text: ['Pick a subject and a chapter, and go. Every session is saved for you, so the totals are real.', 'If your phone keeps distracting you, it can be just the time and a view.'], len: 2.3, side: 'left', tone: PLAIN },
    { name: 'Planner', title: 'Plan the week around everything else.', from: 0.06, text: ['School hours and sleep fill in with one press. If training moves, drag the block. This is a sample week.'], len: 2, side: 'left', tone: PLAIN },
    { name: 'Stats', title: 'See where the hours went.', from: 0.06, text: ['This was one of my own weeks. I’d planned 62 hours, and it tells you that too.'], len: 1.6, side: 'left', tone: PLAIN },
    { name: 'Classes', title: 'Teachers get it free.', from: 0.06, text: ['A teacher makes a class and gives out a code. Students join with it, and it stops working after 30 minutes.', 'This class is a sample.'], len: 1.8, side: 'left', tone: PLAIN },
    { name: 'Settings', title: 'Set it up your way.', from: 0.06, text: ['Dark mode, high contrast, a dyslexia-friendly font and your own colour, on every page.', 'Every change I make is tested for accessibility before it goes live.'], len: 2.1, side: 'left', tone: PLAIN },
    { name: 'Free', title: 'It’s free to start.', text: ['There are 23 Leaving Cert subjects and 16 Junior Cycle ones. It’s not run or endorsed by the State Examinations Commission.'], len: 1.2, side: 'left', tone: PLAIN, link: true },
  ],
  rowcoach: (p) => [
    { name: 'Start', len: 1, tone: PLAIN },
    { name: 'Why', title: p.line, from: 0.12, text: [p.text], len: 1.3, side: 'left', tone: PLAIN, link: true },
    { name: 'Splits', title: 'Same rowing, two different splits.', from: 0.06, text: ['GPS only sees how fast you pass the bank. In this current, the same rowing reads 2:13 going up and 1:49 coming down.', 'Through the water, it’s 1:59.9 both ways.'], len: 2.2, side: 'left', tone: PLAIN },
    { name: 'Drift', title: 'First, it measures the river.', from: 0.06, text: ['Stop, sit still and let the boat drift for 30 seconds. It keeps the part that runs along the river and leaves out the push from the wind.'], len: 1.8, side: 'left', tone: PLAIN },
    { name: 'Course', title: 'It knows our stretch of the Shannon.', from: 0.06, text: ['This is Castleconnell up to O’Briensbridge. I built the line from 15 passes up and 15 down, so the current turns with every bend.'], len: 1.9, side: 'left', tone: PLAIN },
    { name: 'Pieces', title: 'It runs the session.', from: 0.06, text: ['Set up the pieces and the rest, and it counts you in. Pieces are measured along the river, so steering wide doesn’t add metres.', 'This is a sample session.'], len: 2.8, side: 'left', tone: PLAIN },
    { name: 'Gauge', title: 'It won’t guess at a flood.', from: 0.06, text: ['It reads the river gauge at Castleconnell. If the river is higher than anything it has logged, it says so instead of guessing.', 'These levels are samples.'], len: 1.8, side: 'left', tone: PLAIN },
    { name: 'After', title: 'Every piece gets both splits.', from: 0.06, text: ['You can export a session for Strava or Garmin. Until you do, it stays on your phone.'], len: 1.6, side: 'left', tone: PLAIN },
    { name: 'Code', title: 'Tested by replaying real rows.', text: ['I run our watch recordings back through it and check what it says. All the code is on GitHub.'], len: 1.1, side: 'left', tone: PLAIN, link: true },
  ],
  chimley: (p) => [
    { name: 'Start', len: 1, tone: PLAIN },
    { name: 'Why', title: p.line, from: 0.16, text: [p.text], len: 1.4, side: 'left', tone: PLAIN },
    { name: 'Messenger', title: 'It asks who you are, once.', from: 0.06, text: ['This is the part I built. Say yes on Messenger after you’ve said it on WhatsApp, and the rota still counts one of you.', 'The food bank and everyone in it are made up for the demo.'], len: 2.2, side: 'left', tone: PLAIN },
    { name: 'Names', title: 'Two people called Jo?', from: 0.06, text: ['A first name is enough if there’s only one. If not, it adds the surname, and then a number.'], len: 1.8, side: 'left', tone: PLAIN },
    { name: 'Whiteboard', title: 'The whiteboard counts too.', from: 0.06, text: ['Take a photo and it reads the names and ticks. If it isn’t sure which Sam you mean, it asks the coordinator.'], len: 1.9, side: 'left', tone: PLAIN },
    { name: 'Sorting', title: 'The easy replies never need AI.', from: 0.06, text: ['Simple rules read most of them for free. The odd ones go to an AI model, and whatever is still unclear waits for a person.'], len: 1.9, side: 'left', tone: PLAIN },
    { name: 'Dashboard', title: 'Friday night, on one screen.', from: 0.06, text: ['I built the coordinator’s dashboard too. It shows how full each shift is, which replies to check, and messages that are ready to send.'], len: 2.4, side: 'left', tone: PLAIN },
    { name: 'Workflow', title: 'Built in a day, as one Tines workflow.', from: 0.06, text: [`It won ${p.note!.replace(', ', ' at the ')}.`], len: 1.5, side: 'left', tone: PLAIN },
  ],
  'hardware-inspector': (p) => [
    { name: 'Start', len: 1, tone: PLAIN },
    { name: 'Cache', title: p.line, from: 0.12, text: [p.text], len: 2.8, side: 'left', tone: PLAIN },
    { name: 'Files', title: 'It asks Linux directly.', from: 0.06, text: ['Linux keeps files that describe the machine it’s running on. The tool reads them to find the processor, the memory and everything that’s plugged in.'], len: 2, side: 'left', tone: PLAIN },
    { name: 'Devices', title: 'Then it names every part.', from: 0.06, text: ['Each device only gives a number. I look it up in the public ID lists, and if it isn’t there, the number is shown as it is.', 'It found 27 PCI devices in my laptop.'], len: 2.1, side: 'left', tone: PLAIN },
    { name: 'Threads', title: 'Sixteen threads, four times faster.', from: 0.06, text: ['It multiplies two 800 × 800 matrices. Each thread works out its own rows, so no two ever write to the same place.', 'In theory it could be ten times faster. It shows both.'], len: 2.4, side: 'left', tone: PLAIN },
    { name: 'Report', title: 'All of it on one page.', from: 0.12, text: ['You can print the report, pick sections from a menu, or save it as a web page like this one.'], len: 1.9, side: 'left', tone: PLAIN },
  ],
  kidscope: (p) => [
    { name: 'Start', len: 1, tone: PLAIN },
    { name: 'Why', title: p.line, from: 0.12, text: [p.text], len: 1.7, side: 'left', tone: PLAIN, link: true },
    { name: 'Colour', title: 'The logo’s blue is too pale to read.', from: 0.06, text: ['White text on it only gets 3.44 to 1, and the rule is 4.5. So that blue is kept for decoration, and anything you have to read uses a darker one.'], len: 1.8, side: 'left', tone: PLAIN },
    { name: 'Toolbar', title: 'Change it to suit your eyes.', from: 0.06, text: ['The toolbar is on every page, and it remembers what you picked. It can also turn off anything that moves.'], len: 2.4, side: 'left', tone: PLAIN },
    { name: 'Aloud', title: 'Or have it read to you.', from: 0.06, text: ['It goes a sentence at a time and marks the one it’s on. It uses the browser’s own speech, with no outside service.'], len: 1.9, side: 'left', tone: PLAIN },
    { name: 'Leaflets', title: 'Every leaflet opens at work.', from: 0.06, text: ['HSE laptops block Google Drive, where the leaflets used to be. All 38 are now on the site itself.'], len: 1.8, side: 'left', tone: PLAIN },
    { name: 'Tests', title: 'Each page is tested twice.', from: 0.06, text: ['Once as a desktop and once as a phone, with an accessibility scan both times. Every link gets checked too.'], len: 1.7, side: 'left', tone: PLAIN },
    { name: 'Clinic', title: 'The clinic has the last word.', from: 0.06, text: ['The wording comes from them, and their senior team signs off every change. My job is to make it clear.'], len: 1.2, side: 'left', tone: PLAIN, link: true },
  ],
};
/** Which project pages have a walkthrough */
export const hasWalk = (slug: string) => slug in chapters;
