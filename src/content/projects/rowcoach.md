---
title: "RowCoach"
order: 2
summary: "An Android rowing coach that shows speed through the water: GPS speed with the river's current removed, so splits rowing up and down the river can be compared fairly. Built for training on the Shannon between Castleconnell and O'Briensbridge."
role: "Sole developer. I built it for my own training at Castleconnell Boat Club."
tech: "Kotlin, Jetpack Compose, Room, Android sensors (GPS, accelerometer), Paparazzi, Python"
highlight: "The split is corrected for the current as a vector, so it holds on any heading and round every bend. The current is measured by drifting for 30 seconds, from matched up and down passes, or from the river gauge."
liveUrl: ""
repoUrl: "https://github.com/fionnmowlds07-a11y/Neutral-split-phone-app"
slidesUrl: "/rowcoach/index.html"
---

## Why I built it

On a river, GPS speed includes the current. Rowing downstream you look fast and rowing upstream you look slow, so two pieces at the same effort can be over 20 seconds apart per 500 m. I wanted a split I could compare in both directions.

## How it works

You put the phone in the boat, press start and row. The screen shows four big tiles: water split, stroke rate, time and distance. Tap a tile to change what it shows.

- **Removing the current.** GPS gives the boat's speed over the ground, which includes the river. The app subtracts the current as a vector, so the correction is right on any heading and round every bend. What's left is the speed through the water, and that's the split you see.
- **Measuring the current.** There are three ways:
  - **Drift.** Stop and sit still for about 30 seconds, and the app watches how the river carries the boat. Only the along-river part counts; the sideways part is shown as wind push.
  - **Up and down passes.** An up pass and a down pass at the same stroke rate give the current without stopping.
  - **River gauge.** The app reads the OPW gauge at Castleconnell every 30 minutes. After 5 sessions it predicts the current from the river level, but only for levels it has already seen.
- **Stroke rate.** Read from the phone's accelerometer over an 8 second window. PCA finds the boat's fore–aft axis, so it works however the phone is mounted. Autocorrelation then finds how often the stroke repeats, between 14 and 60 strokes a minute.
- **Workouts.** Distance or time pieces, and intervals with rest, like a SpeedCoach. There are presets, or you can build your own, such as 6 × 500 m with 2:00 rest. Pieces start with a 3-2-1 countdown, rests start the next piece on their own, and beeps play at alarm volume.
- **The course.** The Castleconnell to O'Briensbridge course ships with the app. I built it from 15 up and 15 down passes in the crew's watch history, 3,130 m from the boathouse to the spin. Pieces are measured along the river, so steering wobbles and GPS zig-zag don't add metres.
- **After the session.** Every session is saved with water and GPS splits, the current, the river level and a table of pieces, with charts of split and stroke rate. Sessions export to CSV, GPX and TCX, which imports into Strava and Garmin.
- **Privacy.** Everything stays on the phone. The only thing it downloads is public river gauge data.

## Where it's at

It's covered by unit tests, screenshot tests and replays of real sessions. Testing on the water is next.
