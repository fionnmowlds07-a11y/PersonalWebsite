---
title: "Chimley"
order: 3
summary: "A food bank rota that gathers volunteers' replies from WhatsApp, Facebook Messenger and a photo of the whiteboard into one record, so the coordinator knows who is coming, who isn't and where the gaps are. Built in a day as one Tines workflow. Won the Best Innovator award at the Tines × ISE Hackathon, December 2026."
role: "One of a team of four with Jenna, Helena and Joseph. I built the Facebook Messenger side and the coordinator dashboard."
tech: "Tines, Python, React, JavaScript, HTML/CSS, Messenger Platform, WhatsApp Business, Stripe"
highlight: "Best Innovator award, Tines × ISE Hackathon 2026, for how we tackled the problem and the stack we built it on. The same volunteer can answer on WhatsApp, Facebook and the whiteboard and is still counted once."
liveUrl: ""
repoUrl: ""
slidesUrl: "/chimley/index.html"
---

## The problem

Food bank volunteers answer the weekly rota wherever is easiest for them: the WhatsApp group, Facebook, a text, or a tick on the whiteboard. On Friday night the coordinator reads all of them, counts by hand, and often counts the same person twice.

## Why it won

Rather than asking volunteers to download an app or fill in a form, we went the other way: they keep using the apps they already have, and the work of pulling it together moves to the software. That took a lot of moving parts for one day. Messages arrive from WhatsApp Business, the Messenger Platform and a photo of the whiteboard, run through one Tines workflow, and come out on a React dashboard, with Python steps and Stripe for optional gifts along the way.

## What we built

Every reply goes through one Tines workflow:

- **Inbox** turns a message from any app into one record. Simple rules read most replies for free. Only messages the rules are unsure about go to an AI model, and anything still unclear waits for a person.
- **RotaState** counts each shift, with the latest answer winning, and writes a one-line summary such as "Saturday sorting is 2 people short".
- **The coordinator dashboard** shows every shift, the replies to check, and ready-made messages to send back.

The same volunteer could reply on WhatsApp, Facebook and the whiteboard, so names decide who is who: first name if it is unique, then first name and surname, then a number if the full name is shared too ("Fionn Mowlds 1"). Each person is counted once.

Everything fits in one workflow, because the hackathon allowed each team three live workflows.

## My part

- **Facebook Messenger.** I added Messenger to the Inbox and a step that sends replies back to volunteers on Facebook, while a teammate built WhatsApp in parallel.
- **The coordinator dashboard.** I built the screen the coordinator works from: each shift and how full it is, the replies that need a person to check them, and the messages ready to send back.
