# Iron Log - Workout Tracker

## What This Is
A personal workout tracker web app for Corey. He trains 3x/week (Tuesday 6am, Friday 6am, Sunday 6am) following Judd Lienhard's "7 Rules" strength framework plus conditioning from gravel/mountain biking.

## User
- Corey, mid-30s, Bentonville AR
- Avid gravel/MTB cyclist
- Trains at a full gym
- Uses this on his PHONE at the gym (mobile-first)
- Highly visual person

## Design Requirements
- **Mobile-first** (used at the gym on phone)
- **Modern, clean, masculine** styling
- Dark theme preferred (gym-friendly, easy on eyes at 6am)
- Think: matte black, sharp typography, minimal color accents
- Accent color: a single bold color (deep red, electric blue, or warm amber - pick what works)
- Typography: strong, modern sans-serif (Inter, Geist, or similar)
- No clutter. Big tap targets. Easy to use with sweaty hands.
- Smooth animations/transitions
- NO emoji overload, NO pastel colors, NO rounded bubbly UI

## Core Features

### 1. Program View
Display the 3-day program:
- **Tuesday: Heavy Day** (strength focus, dead-stop movements)
- **Friday: Tempo Day** (slow eccentric + pause, isolations to failure)
- **Sunday: Power + Unilateral Day** (ballistic/explosive, single-limb)

Each day shows exercises with target sets, reps, and notes about execution (tempo, dead-stop, etc.)

### 2. Workout Logger
When starting a workout:
- Select the day (or auto-detect by day of week)
- For each exercise, log: weight, reps, sets completed
- Easy +/- buttons to adjust weight (increment by 5lb default)
- Tap to complete a set, auto-advance to next
- Rest timer (optional, tap to start between sets)
- Notes field per exercise

### 3. History / Progress
- Calendar view showing completed workouts
- Per-exercise progress charts (weight over time)
- Volume tracking (total sets x reps x weight per session)
- PR tracking (personal records per exercise)
- Week-over-week comparison

### 4. The Program Data

**TUESDAY - Heavy Day**
| Pattern | Exercise | Sets x Reps | Notes |
|---------|----------|-------------|-------|
| Hinge | Deadlift | 4x5 | Dead stop from floor |
| Push | Pin Press | 4x5 | Dead stop, heavy |
| Pull | Barbell Row | 4x6-8 | |
| Squat | Back Squat | 4x6-8 | |
| Carry | Farmer's Walk | 3x40yd | |
| Rotate | Pallof Press | 3x10/side | |

**FRIDAY - Tempo Day**
All main lifts: 3 sec down, 1 sec pause, explode up (~70% weight)
| Pattern | Exercise | Sets x Reps | Notes |
|---------|----------|-------------|-------|
| Squat | Front Squat | 3x8 | Tempo: 3-1-0 |
| Push | DB Bench Press | 3x8 | Tempo: 3-1-0 |
| Hinge | RDL | 3x8 | Tempo: 3-1-0 |
| Pull | Cable Row | 3x8 | Tempo: 3-1-0 |
| Carry | Suitcase Carry | 3x40yd/side | |
| Rotate | Cable Woodchop | 3x10/side | |
| Isolation | Leg Extension | 3x12 | To failure |
| Isolation | Bicep Curl | 3x12 | To failure |
| Isolation | Lateral Raise | 3x15 | To failure |

**SUNDAY - Power + Unilateral Day**
| Pattern | Exercise | Sets x Reps | Notes |
|---------|----------|-------------|-------|
| Squat | Bulgarian Split Squat | 4x8/leg | Unilateral |
| Hinge | KB Swing | 4x10 | Ballistic |
| Push | Med Ball Chest Pass | 3x8 | Ballistic/power |
| Pull | Single-Arm DB Row | 4x8/arm | Unilateral |
| Power | Jump Squat | 3x5 | Ballistic |
| Carry | Overhead Carry | 3x40yd | |
| Rotate | Med Ball Rotational Throw | 3x6/side | Ballistic |

### 5. Conditioning Tracker (Secondary)
- Log bike rides (date, duration, type: Zone 2 / VO2 Max / HIIT)
- Weekly Zone 2 hour total vs 2-3hr target
- Simple, not a full cycling app

## Tech Stack
- Single-page web app (React or vanilla JS, your call)
- Local storage / IndexedDB for data persistence (no backend needed)
- PWA-capable (installable on phone home screen)
- Offline-first (works without internet at the gym)

## What Success Looks Like
Corey opens this on his phone at 6am Tuesday. It says "Heavy Day." He taps Deadlift, logs 315x5, taps next set, logs 315x5. He finishes in 55 minutes. He can see his deadlift has gone up 20lbs over the last month. It feels fast, looks premium, and never gets in the way.
