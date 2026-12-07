---
title: "StudyRight Ireland"
order: 4
summary: "A Leaving Cert study platform, free to start, used in schools across Cork. Students track their study hours, drill past exam questions by topic, and get answers marked against real SEC marking schemes."
role: "Founder since January 2025. I designed, built and deployed it."
tech: "HTML, CSS, JavaScript, Supabase (Postgres, Auth, Edge Functions), Claude and OpenAI APIs, Stripe, Vercel, Purelymail, Playwright, GitHub Actions"
highlight: "Used by students at Presentation Brothers College, Christian Brothers College, Bruce College, Mount Mercy College and St Angela's College. Live in production with 7,431 past exam questions across 13 subjects, cut from the SEC papers and tagged by topic by a Python pipeline, plus a study timer, planner, stats and classrooms for teachers. Its AI corrector marks typed or photographed answers against the SEC marking schemes, and is being upgraded since 1 December 2026. Backed by nearly 800 commits, CI and end-to-end tests."
liveUrl: "https://studyrightireland.com"
repoUrl: ""
slidesUrl: "/studyrightireland/index.html"
---

## What it does

StudyRight is built around the Irish state exams. Accounts are free, with no card needed.

- **Study tracker.** A timer logs every hour against a subject and topic. There is a weekly planner, an exam countdown, a study journal and stats, plus an AI summary of your recent study sessions.
- **Past exam questions.** Questions are cut out of the SEC papers and sorted by topic, at higher and ordinary level. Students can drill one topic at a time or print a set of questions to do on paper.
- **Full papers and marking schemes.** A Python script downloads the papers and marking schemes from examinations.ie, including deferred sittings, and a second script links each paper to its marking scheme.
- **Classrooms.** Teachers sign in to their own dashboard, set up classes, post announcements, assign questions from the question bank and grade what students send back.

## The AI corrector

A student types an answer, or photographs up to 12 handwritten pages, and gives the question and how many marks it's worth. Photos are shrunk in the browser first, because phone photos are several megabytes each.

The answer goes to a Supabase Edge Function, which looks up the official marking scheme documents for that subject and level and marks against them. Each subject is marked in one of four ways:

- **Calculations** (Maths, Accounting, Computer Science): marks for correct method even when the final number is wrong, and a different valid method is never penalised.
- **Science** (Biology, Chemistry, Physics, Ag Science): key facts and terms are checked against the scheme, not the writing style, and diagrams are marked on their own.
- **Languages** (Irish, French, German): grammar, range of vocabulary, and meaning in translations.
- **Essays** (English, History, Business and others): each valid point is found and checked against the scheme.

The page only says an answer was marked against the official scheme when that subject's scheme is actually loaded. The result shows a breakdown of where marks were gained and lost. AI features have daily or weekly limits that depend on your plan, checked on the server.

## How it's built

The site is plain HTML, CSS and JavaScript with no build step, hosted on Vercel. Supabase handles sign-in (including Google), the Postgres database and the Edge Functions. Paid plans, Plus and Premium, go through Stripe Checkout. Security headers and a Content Security Policy are set in the Vercel config.

## How I work on it

Every change starts as an issue with a user story, gets its own branch and goes through a pull request. Vercel builds a preview of each pull request, and `main` is protected, so nothing merges until CI passes:

- ESLint on the JavaScript
- Playwright tests on a desktop and a phone, with axe scans for WCAG 2.1 AA, keyboard checks, and a check that every file each page loads actually exists
- the database rebuilt from its migrations in a throwaway Supabase, linted and tested with pgTAP

Merging deploys to the live site. A runbook covers running it locally, deploying, rolling back and changing the database.
