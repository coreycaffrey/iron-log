# Iron Log V2 - Personal Health Dashboard

## Overview
Expand from workout tracker to full personal health dashboard. Same design language (matte black, warm amber, Inter font, mobile-first). This is ONE app, not separate tools.

## Existing (Keep + Refine)
- 3-day strength program (Tue/Fri/Sun)
- Workout logger with weight/rep tracking, +/- buttons, rest timer
- Exercise progress charts and PR tracking
- PWA, offline-first, IndexedDB

## New Features

### 1. Dashboard Home Screen
The first thing Corey sees when he opens the app. A single glance at his day:
- **Weight**: Today's weight (or most recent), trend arrow (up/down vs 7-day avg)
- **Calories**: Running total for today vs target, macro breakdown (P/C/F bars)
- **Peptides**: What's due today, what's been checked off
- **Training**: Today's scheduled workout OR ride, with quick-start button
- **Weekly summary strip**: Mon-Sun showing completed workouts (weight icon), rides (bike icon), rest days

### 2. Food Log (AI Chat Input)
This is the killer feature. No barcode scanning, no database searching.
- Text input at top: "2 eggs, toast with butter, black coffee"
- App sends to LLM API, gets back estimated: calories, protein, carbs, fat
- Shows the estimate with a confirm button
- Logged items appear as a timeline for the day
- Can edit/delete entries
- Running totals update in real-time
- Daily target: configurable (e.g., 2500 cal, 180g protein, 250g carbs, 80g fat)
- **Implementation**: Use OpenAI API (gpt-4o-mini is cheap and fast for this). Store API key in app settings. Serverless function on Vercel to proxy the API call.
- **Prompt engineering**: System prompt should return JSON with {calories, protein, carbs, fat, items: [{name, calories, protein, carbs, fat}]}. Be generous with estimates (restaurant portions, not measuring cups).

### 3. Peptide Tracker
Corey's current protocol:
- **GHK-Cu**: 100mcg vial, 3mL bac water, 10 units daily, morning with food, alone (no other peptides within 30 min)
- **Tesamorelin**: 1mg/day, 5 days on / 2 days off, before bed fasted
- **Retatrutide**: 3mg/week split Mon/Thu
- **MT2**: 10mg vial, 2mL water, 30 units/week loading (3x/week), 5 units maintenance
- **MOTS-c**: 40mg vial, 4mL bac water (10mg/mL), starting 1mg/day ramping to 2mg/day, before afternoon bike ride

UI:
- Today's peptide schedule as a checklist (morning, pre-ride, bedtime)
- Tap to mark as taken (with timestamp)
- Cycle tracker showing on/off days (especially Tesamorelin 5/2)
- Vial inventory: track how much is left in each vial
- Protocol notes editable by user
- Color coding: green (taken), amber (due), gray (off day)

### 4. Ride Planner and Log
Corey rides gravel and mountain bikes in Bentonville.
- **Weekly plan**: Schedule rides by day, type, and target duration
  - Types: Zone 2 (easy), VO2 Max (hard intervals), HIIT (short sharp), Fun Ride (no structure)
  - Each type gets a different color badge
- **Ride log**: Date, type, duration, distance (optional), route (optional), notes
- **Weekly Zone 2 target**: 2-3 hours. Show progress bar.
- **Conditioning summary**: Did you hit 1x VO2 Max, 1x HIIT, 2-3hrs Zone 2 this week?
- Manual entry (Corey logs after rides). No Strava integration needed for V1.

### 5. Weight Tracking
- Manual entry: tap weight, type number, save
- Chart: 30-day and 90-day trend lines
- 7-day moving average
- Goal weight (optional, configurable)
- Morning weight focus (one entry per day, most recent wins)
- Future: iOS Shortcut integration to auto-push from Apple Health

### 6. Settings
- Daily calorie/macro targets
- Peptide protocol editor (add/remove/edit compounds)
- Workout program editor (swap exercises)
- API key for food logging
- Weight goal
- Theme (dark only for now, but architecture for future light mode)

## Tech Stack
- React + Vite + TypeScript (keep existing)
- IndexedDB via Dexie.js for all local data
- Recharts or lightweight charting lib for progress/weight charts
- PWA with offline support
- Vercel deployment with one serverless function for AI food logging proxy
- TailwindCSS for styling (or keep existing CSS approach if cleaner)

## Design Notes
- Keep the matte black (#0a0a0a) + warm amber (#e8932a) palette
- Dashboard cards should have subtle borders or very slight elevation, not flat
- Micro-animations on check-offs (satisfying tap feedback)
- Bottom nav updates: Home (dashboard), Train, Eat, Peptides, Progress
- Each section should feel like the same app, unified design language
- Numbers should be BIG and readable (weight, calories, reps)
- Swipe gestures where natural (swipe between days on food log)

## What Success Looks Like
Corey wakes up at 6am Tuesday. Opens Iron Log. Dashboard shows: 188.4 lbs (down 0.6 from last week), yesterday's calories were 2,380/2,500, GHK-Cu is due this morning, and it's Heavy Day. He checks off GHK-Cu, heads to the gym, logs his lifts. After breakfast he types "3 eggs scrambled, 2 pieces sourdough toast, coffee with cream" and it logs 620 cal / 35g P / 42g C / 32g F. Before his afternoon ride he checks off MOTS-c. At night he checks off Tesamorelin. Everything in one place.
