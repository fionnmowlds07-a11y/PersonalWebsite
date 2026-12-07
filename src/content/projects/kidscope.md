---
title: "Kidscope"
order: 5
summary: "A public health web portal for Kidscope, a paediatric community child health service under HSE South West."
role: "Volunteer web developer since August 2026, with NICHE Health Project (Cork) CLG."
tech: "HTML, CSS, JavaScript, Playwright, axe"
highlight: "Worked with clinical staff and healthcare directors on requirements, and built in an accessibility toolbar with a dyslexia-friendly typeface, contrast boost, colour-blind palette and read-aloud."
liveUrl: "https://kidscope.ie"
repoUrl: "https://github.com/fionnmowlds07-a11y/Kidscope"
---

## The clinic

Kidscope is a free, consultant-led community paediatric clinic in Cork city northwest, set up in 2010. It assesses children aged 0 to 6 and is a teaching clinic for UCC medical students. Most visitors are parents who have been referred by a public health nurse, many of them on phones. The rest are health professionals using the resource library, often on HSE work laptops.

The wording on the site comes from the clinic, and the senior team signs off every change. I don't write medical advice or claims for them: my job is to present what they send clearly.

## Accessibility

- **Colour.** The brand blue from the logo fails WCAG AA for text against white, so the site uses two blues: the brand blue for decoration and large headings, and a darker blue for links, small text and anything with white text on it.
- **Reading.** Lexend, a typeface the clinic asked for to help readers with dyslexia, at 17px with short, left-aligned lines.
- **Accessibility toolbar.** On every page: a dyslexia-friendly font, high contrast, a colour-blind friendly palette, text size, reduce motion, and "read this page aloud". Settings are saved and applied before the page appears, so there's no flash of the default look.
- **Colour-blind mode.** Based on the Okabe–Ito palette, which stays distinguishable for the three common types of colour blindness, and every colour in it is checked against WCAG AA.
- **Read aloud.** Uses the browser's built-in speech, with no outside service. It reads the page one sentence at a time and highlights the sentence being read.

Playwright tests check every page on a desktop and a phone, with an axe WCAG 2.1 AA scan, and check that every link works.

## Built for HSE laptops

HSE work laptops block Google Drive, where the clinic's leaflets used to be. So all 38 resource PDFs are hosted on the site itself and open in an in-page viewer. There is also a simple site search for visitors who don't know where things are, and pages load in the background when you hover over a link, so they open almost instantly.
