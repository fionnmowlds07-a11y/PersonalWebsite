// The finished portfolio writing. Drafts for the other tabs stay in the mockup until they are final.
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

export interface EvidenceItem { img?: string; w?: number; h?: number; alt?: string; caption: string; project?: string; notes?: string[]; file?: string }

/* 1. About me */
export const aboutMe = {
  interests: [
    final('Two areas of software interest me most: practical tools, such as my own project RowVision, and backend and cloud development, such as StudyRight Ireland. I love the practical side of building things that help people, paired with the power and range of cloud development.'),
    final('For residencies, I would love to work in embedded systems, to get real experience with low-level code and creating practical tools, and in backend or cloud development, in a collaborative environment.'),
  ],
};
