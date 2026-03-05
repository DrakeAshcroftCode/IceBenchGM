# Icebench GM

A browser-based hockey manager simulation game built with vanilla JavaScript and Vite.

This README is the full game guide and technical reference for players, tuners, and contributors.

## Table of Contents

1. [Quick Start](#quick-start)
2. [What Kind of Game This Is](#what-kind-of-game-this-is)
3. [Franchise Setup](#franchise-setup)
4. [Core Gameplay Loop](#core-gameplay-loop)
5. [Roster and Lineup Rules](#roster-and-lineup-rules)
6. [Simulation Model Deep Dive](#simulation-model-deep-dive)
7. [Rink Model and On-Ice Visualization](#rink-model-and-on-ice-visualization)
8. [Event Feed, Review Mode, and Snapshots](#event-feed-review-mode-and-snapshots)
9. [Player Model](#player-model)
10. [Training System](#training-system)
11. [Staff System](#staff-system)
12. [Business and Finance System](#business-and-finance-system)
13. [Transactions: Free Agency, Waivers, Trades](#transactions-free-agency-waivers-trades)
14. [League and Season Progression](#league-and-season-progression)
15. [Save/Load and Data Integrity](#saveload-and-data-integrity)
16. [UI Reference](#ui-reference)
17. [Balancing and Tuning Guide](#balancing-and-tuning-guide)
18. [Known Limitations / Current Scope](#known-limitations--current-scope)
19. [Project Structure](#project-structure)
20. [Developer Notes](#developer-notes)
21. [Alpha Release Checklist](#alpha-release-checklist)
22. [Deployment Guide (Browser + iOS)](#deployment-guide-browser--ios)

## Quick Start

### Requirements
- Node.js 18+ recommended
- npm

### Run locally
1. `npm install`
2. `npm run dev`
3. Open the local Vite URL shown in your terminal

### Build production bundle
- `npm run build`
- `npm run preview`

## Alpha Release Checklist

Use this checklist before sharing with playtesters:

1. Build sanity:
- Run `npm run build` and confirm it completes without errors.
- Run `npm run preview` and test one full sim flow in a production build.

2. New player entry flow:
- Confirm app opens on the Main Menu.
- Confirm `New Franchise`, `Load Save`, and `Continue` all behave correctly.
- Confirm settings open/close and persist across refresh.

3. Save integrity:
- Start a new franchise, sim at least one game day, save, refresh, load, and verify continuity.
- Delete save from menu and verify expected behaviour.

4. Match Centre review:
- Confirm event scrubber is draggable.
- Confirm clicking feed events updates rink state and does not break scroll context.
- Confirm pause/resume and speed changes behave during live simulation.

5. Mobile/tablet pass:
- Verify at `390x844` and `768x1024`.
- Confirm side nav, roster tables, and Match Centre stay readable and usable.

6. Accessibility pass:
- Verify dark mode and light mode contrast.
- Verify reduced-motion setting disables flashing/animated effects.

## Deployment Guide (Browser + iOS)

### Browser deployment (fastest alpha path)

Any static host works (`Netlify`, `Vercel`, `Cloudflare Pages`, `GitHub Pages`).

General flow:
1. Run `npm run build`.
2. Upload the `dist/` folder to your host.
3. Configure SPA fallback so all routes serve `index.html` (important for client-side navigation).

Recommended playtest path:
- Use Netlify Drop for first alpha (`dist` drag-and-drop).
- Then connect repo for automatic deploys on push.

### iOS deployment (native wrapper + TestFlight)

Use Capacitor to wrap the web build for iOS:

1. Install Capacitor packages:
- `npm install @capacitor/core @capacitor/cli @capacitor/ios`

2. Initialise Capacitor:
- `npx cap init "Icebench GM" "com.yourstudio.icebenchgm" --web-dir=dist`

3. Build web app and sync iOS project:
- `npm run build`
- `npx cap add ios`
- `npx cap sync ios`

4. Open in Xcode:
- `npx cap open ios`

5. In Xcode:
- Set signing team/bundle id.
- Set app icon/splash assets.
- Build to device.
- Archive and upload to App Store Connect.

6. TestFlight:
- Create an internal testing group.
- Add playtesters.
- Push release notes focused on known alpha limitations and feedback asks.

Notes:
- iOS requires an Apple Developer account for TestFlight distribution.
- Rebuild and resync after each web change: `npm run build && npx cap sync ios`.

## What Kind of Game This Is

Icebench GM is a single-player franchise simulation where you act as GM and shape:
- On-ice identity (roster construction, lines, role fit)
- Team quality progression (training, staff choices)
- Organizational health (ticketing, fan support, cashflow)

The game is intentionally event-driven and transparent: each simulated match produces a play-by-play feed, an on-ice visual snapshot per event, and moment-by-moment review controls.

## Franchise Setup

At start, you choose one of two modes:

### 1) Existing Team
- Select from league templates.
- League currently contains 8 teams total.
- Your selected team becomes the player franchise; remaining teams are AI-controlled.

### 2) Custom Franchise
- Define team identity:
  - Name, city, arena
  - Primary/secondary/accent colors
  - Starting cash
  - Salary cap
  - Fan support
- Build opening roster from:
  - Shared player database (free-agent style pool, 140 players at boot in current seed set)
  - Custom-created players with editable attributes and bio
- Custom mode keeps the full default league as AI opponents, then adds your franchise on top.

### Custom roster validation
A franchise cannot launch if role minimums are missing.
Required minimums:
- `C: 2`
- `LW: 2`
- `RW: 2`
- `D: 4`
- `G: 1`

If below minimums, setup blocks launch and tells you exactly which roles are short.

## Core Gameplay Loop

Each week you can:
- Manage roster (sign, release, claim waivers)
- Set lines and goalie starter
- Submit trades
- Adjust training plan
- Hire/downgrade/upgrade staff
- Adjust business levers (tickets, merch, concessions, capacity, season tickets)
- Simulate the week

When you click **Advance Week**:
1. Waivers are processed
2. Season rollover happens if schedule ended
3. Training effects are applied
4. Match is simulated in detail (full event stream)
5. Other AI league games are simulated
6. Morale/attribute drift and business finances update
7. Inbox and last-game state update
8. Week increments
9. Autosave triggers

## Roster and Lineup Rules

### Game-day eligibility
A team can only play if its roster satisfies minimum positional requirements above.

### Lineup slots
The active lineup uses explicit slots:
- `line1C`, `line1LW`, `line1RW`
- `line2C`, `line2LW`, `line2RW`
- `pair1D1`, `pair1D2`
- `pair2D1`, `pair2D2`
- `starterG`

### Validation behavior
- Slot position must match player position.
- Non-goalie duplicate assignments are rejected.
- Invalid/missing assignments are sanitized to best available defaults.

## Simulation Model Deep Dive

This section explains how games are generated.

### Important architecture fact
The full week result is computed first, then played back visually at chosen speed.
- Sim speed changes playback timing only.
- Sim speed does not change outcomes/probabilities.

### Match structure
- Regulation: 3 periods, 20:00 each
- Overtime: 5:00 sudden-death style sequence if tied after regulation
- Event-based clock decrement using random shift chunks

### On-ice unit construction
Each shift picks:
- 1 forward line
- 1 D pair
- 1 goalie

Roles used by sim and visuals:
- `C`, `LW`, `RW`, `D1`, `D2`, `G`

### Core event family
Main event types include:
- `stoppage`, `faceoff`, `carry`, `pass`, `shot`, `goal`, `recovery`, `hit`, `block`, `takeaway`, `penalty`, `overtime`

### Possession and puck-chain tracking
The sim tracks possession flow per team:
- Current carrier
- Pass-chain depth
- Lane context (`left`, `right`, `cycle`, `middle`)

This is used to:
- Make events read coherently as puck movement
- Reward sustained possession chains
- Improve sequence realism (pass setup into shot windows)

### Event selection and context
Each loop step computes:
- Possession bias (team profile + faceoff quality + manpower)
- Lane selection
- Event roll

Typical order influence:
- Pass windows can chain into shot windows
- Chain depth improves passing and shooting opportunities
- Defensive actions can flip possession

### Passing logic
Passes evaluate:
- Passer passing/skating
- Receiver role/lane fit
- Interceptor defensive lane coverage
- Lateral risk
- Manpower advantage
- Handedness role modifiers

Outcomes:
- Completed pass event (`A passes to B`)
- Intercepted pass event (`A attempts to pass... intercepted by X`)

Both attempts and completions are tracked in stats and snapshots.

### Shooting logic
Shot quality blends:
- Attacker profile and support passing
- Shooter skills
- Defender pressure
- Manpower state
- Possession-chain setup bonus
- Handedness/role lane bonus

Outcome is probabilistic (`goal` vs `save/shot`).

### Goal and shot consistency
Shot visuals are outcome-aware:
- Goal events target goal mouth region
- Save/shot events target goalie marker region when available

This keeps visual shot-line intent aligned with result text.

### Faceoffs and restarts
Faceoffs occur:
- Period starts
- Post-goal centre reset
- Many stoppages
- Whistle contexts (icing/offside/frozen puck/out-of-play)

Faceoff positioning includes:
- Dot-aware placement
- Team-side orientation at the dot
- Winner/loser centre alignment
- Wing/defense offsets

### Penalties and manpower
Current penalty model:
- 2-minute minors
- Multiple active minors possible
- Skater count reduces with active minors (down to 3 skaters)
- Power-play events trigger with enhanced scoring windows
- Penalty can be cleared after PP goal (minor logic)

### Overtime
If tied after regulation:
- Overtime opening event + faceoff at centre
- Turnover/pass-to-finish sequence can occur
- Sudden-death goal decides game

## Rink Model and On-Ice Visualization

The rink uses a normalized 0-100 coordinate space mapped to a 200x100 ft model (2:1).

### Geometry model
Reference model includes:
- Goal lines
- Blue lines
- Centre line and centre circle
- Offensive/neutral faceoff dots
- Offensive faceoff circles
- Creases and nets
- Rounded corners via elliptical board limits

### Coordinate safety and board behavior
Positions are clamped to rink bounds, including curved-corner vertical limits, so players and puck stay on playable ice.

### Marker rendering
- Player markers are role-labeled circles
- Team colors drive fill colors
- Contrast ring color is generated from team color (rotated hue strategy)
- Highlight ring marks current actor

### Puck and shot overlays
- Puck marker rendered per event frame
- Shot layer draws directional line + endpoint marker

## Event Feed, Review Mode, and Snapshots

### Live mode
While simulation is playing:
- Feed updates event-by-event
- Rink frame updates per event
- Goal strip flashes for scoring plays
- Clock strip shows period + countdown + regulation/OT label

### Review mode (post-game)
After simulation:
- Slider lets you scrub any event index
- Clicking feed events jumps to that exact moment
- "Jump To Latest" returns to final state

### Snapshot payload per event
Each event stores:
- `scoreFor`, `scoreAgainst`
- Stat snapshot (shots, hits, passes, faceoffs, takeaways, giveaways, PP)
- Current manpower (`us`, `opp` skaters)

This is why scoreboard and mini-stats can reflect the selected historical moment.

### Player moment context
Each event stores per-player moment descriptors:
- Team, role, zone
- Intent
- Objective
- Current action

Click any player or feed name to inspect that player and their selected-moment behavior.

## Player Model

### Identity fields
Each player includes:
- `id`, `name`, `teamId`, `pos`
- `age`, `handedness`, `bio`, `potential`
- `ovr`, `morale`, `contract`
- `stats`, `attrs`

### Attribute families
Skater attributes:
- `shooting`, `passing`, `skating`, `defense`, `physical`, `faceoff`, `discipline`, `endurance`

Goalie attributes:
- `reflexes`, `positioning`, `reboundControl`, `puckTracking`, `discipline`, `endurance`

### Handedness effects
Role + handedness influences passing lanes and shot quality.
Examples:
- Off-wing forwards can get stronger inside-lane shooting bonuses
- Strong-side skaters get lane-specific passing boosts

### Fatigue model
Per game, players carry temporary fatigue:
- On-ice shifts add fatigue
- Bench time recovers fatigue
- Fatigue affects event weighting and finishing quality

### Stats tracked (high level)
Skaters:
- GP, G, A, P, shots, hits, PIM, plus/minus, blocks
- takeaways, giveaways, passes attempted/completed
- faceoff wins/losses, TOI

Goalies:
- starts, W/L/OTL, saves, shots against, goals against, shutouts, TOI

## Training System

Training plan fields:
- Focus: `balanced`, `shooting`, `passing`, `skating`, `defense`, `conditioning`, `goaltending`
- Intensity: 1-4

Applied weekly before match simulation.

### What training changes
- Targeted attribute progression/regression chances
- Morale effects (especially with conditioning)
- Age curve impact (younger players typically grow faster)
- Potential headroom influence
- Staff-quality multipliers (head/assistant/goalie coach)

### OVR recalculation
OVR is recalculated from attribute blends during progression phases.

## Staff System

Staff roles:
- Head Coach
- Assistant Coach
- Goalie Coach
- Scouting Director
- Marketing Director
- Medical Lead

Each role has:
- Tier level (1-4): Budget, Standard, Premium, Elite
- Salary derived from role base salary * level
- Transition cost when changing level

### Staff impact areas
- Coaching staff: training efficiency and growth shape
- Marketing director: attendance/revenue lift
- Scouting/medical: modeled as weekly expense and ecosystem quality factors

## Business and Finance System

Business controls:
- Ticket price
- Merch price
- Concession price
- Arena capacity
- Season ticket base

### Weekly revenue components
- Gate revenue
- Merch revenue
- Concession revenue
- Sponsor revenue

### Weekly expense components
- Player payroll (weeklyized)
- Staff payroll
- Travel
- Facility operations
- Scouting
- Medical

### Fan dynamics
Fan loyalty evolves from:
- Win/loss and score margin
- Attendance success
- Ticket pressure

Team fan support is blended from prior support + loyalty trend.

### Cash pressure
If team cash gets too low, inbox warnings fire and roster/staff decisions become constrained.

## Transactions: Free Agency, Waivers, Trades

### Free agents
- Sign if cap and cash-buffer checks pass
- Signed player joins roster and can be lined up immediately

### Releasing players
- Release sends player to waiver wire
- Buyout cost is applied
- Player clears after expiry and may become FA or be claimed by AI
- Release blocked if it would make roster unplayable

### Waiver claims
- Can claim if cap and cash checks pass
- Claimed player joins roster and lineup is re-sanitized

### Trades
- You offer one player for one AI target
- AI acceptance evaluates trade value + team needs + premium on key positions
- Trade is blocked if either roster would fail minimum playable requirements
- Trade block refreshes regularly (every 2 weeks and key refresh points)

## League and Season Progression

### League composition
- Existing-team start: 8 total teams (you + 7 AI)
- Custom-franchise start: 9 total teams (you + 8 AI default teams)
- AI vs AI games are simulated each week

### Schedule
- 30-week season schedule
- `Preseason` transitions to `Regular Season` early in year

### Season rollover
When schedule completes:
- Season year increments
- Week resets
- New schedule generated
- Players age
- Attribute/OVR progression/decline pass runs by age/potential
- Prospect class is generated into free-agent market

## Save/Load and Data Integrity

### Persistence
- Save backend: browser `localStorage`
- Key: `icebench-gm-save`
- Versioned payload for compatibility checks

### Save triggers
Manual:
- Save button

Autosave after:
- New franchise creation
- Week simulation completion
- Line update
- Trade acceptance
- Training update
- Business update
- Staff change
- Signing / release / waiver claim

### Hydration safety
Loaded states are normalized/sanitized:
- Roster/player shapes
- Lineup slots
- Last-game frame and snapshot safety
- Staff/training/business defaults

## UI Reference

Main panels:
- Hero header + action buttons
- KPI strip
- Roster + Free Agents
- Lines + Waiver Wire
- Trade Desk
- Training + Business
- Staff Hiring
- Front Office Feed + Player Inspector
- Match Centre
- League Database + Last Game

### Match Centre details
- Scorebug
- Clock strip (mode, period, time, regulation/sudden death)
- Goal flash animation on scoring events
- Full rink visual with players/puck/shot line
- Mini-stat line
- Review slider and event selection
- Newest-first event feed

### Player Inspector stability
Inspector panel uses fixed height/scroll to avoid layout jumping from variable content.

### Sim speed options
- `0.05x`, `0.1x`, `0.25x`, `0.5x`, `1x`, `2x`, `4x`, `8x`

## Balancing and Tuning Guide

Use this section if you want to tune gameplay feel.

### Where to tune
- `src/engine.js`
  - Event probabilities and cutoffs
  - Pass/shot chance formulas
  - Penalty frequency and PP conversion
  - Fatigue rates
  - Training growth curves
  - Financial demand/revenue/expense formulas

- `src/data.js`
  - League/team seeds
  - Roster seeds
  - Free-agent generation ranges

### Common tuning goals
1. Slower, tactical hockey:
- Reduce pass/shot event frequency
- Increase carries/recoveries
- Slightly lower shot quality ceiling

2. Higher-scoring league:
- Raise baseline shot-goal chance floor
- Reduce goalie composite impact

3. Tighter cap pressure:
- Lower default team money
- Raise travel/facility/scouting/medical coefficients

4. Stronger training impact:
- Increase progression chance multipliers
- Raise focus attr gain probabilities

## Known Limitations / Current Scope

Current scope intentionally excludes some major systems (for now), such as:
- Full injuries/rehab workflows
- Draft lottery and full draft board UX
- Contract term negotiation and arbitration layers
- Full playoffs/bracket progression
- Multiplayer/online sync

The current build is already deep enough for strong GM loops, but these are natural expansion lanes.

## Project Structure

- `index.html` - app shell
- `src/main.js` - UI rendering, interaction handlers, simulation playback loop
- `src/engine.js` - core simulation logic and game mechanics
- `src/data.js` - league/team/player seed data and generated pools
- `src/storage.js` - save/load/delete persistence
- `src/styles.css` - layout, rink visuals, animation, responsive rules
- `docs/plan.md` - planning notes and future direction

## Developer Notes

### Useful commands
- `npm run dev`
- `npm run build`
- `npm run preview`

### Practical guidance for contributors
- Keep simulation logic pure-ish in `engine.js` where possible.
- Keep UI state transitions centralized in `main.js`.
- Preserve snapshot integrity when adding event types (review mode depends on this).
- If adding new stats, wire them through:
  - event creation
  - snapshot accumulator
  - mini-stat display
  - player inspector

### Quality target
When adding new simulation logic, validate three things together:
1. Statistical correctness (numbers and outcomes)
2. Log coherence (puck possession chain reads correctly)
3. Visual coherence (frame + shot path + result agree)
