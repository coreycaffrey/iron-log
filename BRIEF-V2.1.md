# Iron Log V2.1 - Fixes and New Features

## Bug Fixes

### 1. Peptide Duplicates
The peptide seeding in PeptidePage.tsx runs the seed function but duplicates appear. Fix:
- Add a proper dedup check before seeding (check by name, not just count)
- Or clear and re-seed if count doesn't match expected
- Make sure each peptide shows ONCE per timing group on the today view

### 2. Dashboard Weight Display
Current: Weight is the lead card with big "--- lb" display. This feels like a scale app.
Change: Replace with a MINIMAL trend sparkline chart. The trend line is primary (up/down over last 14-30 days). Current weight number should be small/secondary, shown next to or below the sparkline. Think: a thin amber line showing direction, with current weight in small text. The vibe is "you're trending down" not "you weigh 188.4 lbs." If no data yet, show a subtle placeholder like "Log your first weigh-in" instead of "---".

## New Features

### 3. Peptide Protocol Editor
Add a way to create, edit, and manage peptide protocols:
- Accessible from the Peptides page (gear icon or "Manage Protocols" button)
- List all protocols (active and inactive)
- Toggle active/inactive per protocol
- Add new protocol form:
  - Name (text)
  - Dosage (text, freeform like "1mg/day" or "10 units")
  - Frequency: Daily, Specific Days (multi-select M/T/W/T/F/S/S), Cycle (X on / Y off)
  - Timing: Morning, Pre-Ride, Bedtime, Custom time
  - Notes (text)
  - Cycle start date (if cycle frequency)
- Edit existing protocol (same form, pre-filled)
- Delete protocol (with confirmation)
- Changes take effect immediately on the today view

### 4. Conditioning Scheduler
Add ride/run planning and scheduling. This is separate from the workout program (which is strength).

**Schedule View** (accessible from Train page or a new sub-nav):
- Weekly calendar showing planned conditioning sessions
- Add a session:
  - Type: Zone 2 Ride, VO2 Max Ride, HIIT, Speed Intervals, Fun Ride, Run, Other
  - Day of week
  - Duration target (minutes)
  - Notes (route, intensity notes, etc.)
- Default schedule to seed:
  - Mon: Zone 2 Ride, 60 min
  - Wed: VO2 Max Ride, 45 min (hard intervals on climbs)
  - Sat: Fun Ride, 90 min
- Edit/delete planned sessions
- Recurring by default (repeats weekly)

**Conditioning Log**:
- When a planned session's day arrives, it shows on the Dashboard and Train page
- Tap to log: actual duration, distance (optional), notes
- Mark as completed or skipped
- Weekly conditioning summary:
  - Zone 2 hours: X / 2-3hr target (progress bar)
  - VO2 Max sessions: X / 1 target
  - HIIT sessions: X / 1 target

**Integration with Dashboard**:
- Dashboard Training card should show BOTH strength workout and conditioning if both are scheduled today
- Example: "Heavy Day + Zone 2 Ride (60 min)"

### 5. Food Logging - Wire Up for Real
The mock estimate function should be replaced with a real approach. Options:
- Best: Use an API endpoint. Create a simple Vercel serverless function at /api/estimate that takes {description: string} and calls OpenAI gpt-4o-mini with a prompt to return {calories, protein, carbs, fat, items: [{name, qty, calories, protein, carbs, fat}]}
- For now (offline/local): Create a built-in estimator using common food database. Map common foods to approximate macros. Not as good as AI but works offline. Keep the API approach as primary when available.
- Store the approach preference in settings

## Design Notes
- Keep everything consistent: matte black, warm amber, Inter font
- Protocol editor and conditioning scheduler should feel native, not like settings buried in a menu
- Big tap targets, gym-friendly
- Micro-animations on check-offs and completions
- Conditioning type badges should have subtle color differentiation:
  - Zone 2: blue-ish
  - VO2 Max: red-ish  
  - HIIT: orange
  - Fun Ride: green
  - Run: purple
  These should be muted/dark versions that fit the dark theme, not bright badges
