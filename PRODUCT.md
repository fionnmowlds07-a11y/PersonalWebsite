# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro static site with TypeScript and GSAP. v4 mockup: a dark redesign of fionnmowlds.website (v3, the light navy version, is kept in `previous-v3/`).

## Users

CareersLab markers grading Assignment 1 against the brief in `brief/`, then recruiters and residency partners scanning quickly.

## Product Purpose

Fionn Mowlds' professional portfolio as an emerging software engineer. One tab per heading in the brief, in the brief's order.

## Capabilities and Constraints

- The brief's seven headings are the first seven tabs, in order, then Projects. Tabs live in the navy panel on every page.
- LinkedIn and CV are in the top bar on every page.
- No declarations on the site. They go in with the submission.
- Reflections must be Fionn's own words. Unwritten parts stay visibly marked.

## Brand Commitments

Dark and bold. One dark ground, one accent, colour set only through role tokens in `src/styles/global.css` (`--bg`, `--surface`, `--text`, `--muted`, `--accent`, `--accent-ink`, `--blade-a/b/c`). Palettes under trial: night (default), ember, violet, mono, each with a light and a dark mode (dark is the default without JS; otherwise the system setting or the toggle). Bricolage Grotesque for headings, Figtree for text, JetBrains Mono for dates, tags, notes and the `01 / 07` section numbers. The oar blade (logo, the Projects oar with its feather and ripple, the tab sweep) is the one personal detail: no other rowing elements. Print always falls back to black on white. Take ideas from jamieruane.ie (same brief), never its look: no lime accent, Space Grotesk, particles or terminal gimmicks.

## Product Principles

- Reflection and evidence over description.
- Never invent events, people, feelings, certificates, metrics or goals.
- Content is readable without JavaScript, with motion paused, and on a phone.
