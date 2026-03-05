# Browser Hockey Manager Sim Plan

## Product Direction
A single-player hockey manager game focused on high-frequency strategic decisions:
- Build and manage a roster under a hard cap.
- Progress week-by-week through a season.
- Balance wins, fan support, and cash flow.
- Respond to front office events (injuries, owner goals, player demands).

## MVP (Current Prototype + Next)
### Implemented now
- Season loop with weekly sim.
- Team metrics: record, fan support, finances, payroll/cap.
- Roster management: sign free agents, release players.
- Basic morale + player growth/decline effects.

### Next step backlog
1. Line combinations and role-based effects (top line minutes, goalie starts).
2. Injury/event system that creates short-term tactical tradeoffs.
3. Trade market with AI teams and value model.
4. Staff systems (coach/scouts) affecting development and scouting certainty.
5. Draft + prospect pipeline.
6. Save/load game state to localStorage.

## Technical Architecture
- `src/data.js`: static seed data.
- `src/engine.js`: deterministic-ish sim logic and action handlers.
- `src/main.js`: stateful UI rendering and interactions.
- `src/styles.css`: responsive layout and game theme.

## Recommended Build Sequence
1. Stabilize engine as pure functions and add unit tests.
2. Split UI into reusable view components.
3. Add persistence layer + versioned save schema.
4. Add content pipeline (JSON data for names, events, teams).
5. Tune economy and game balance with telemetry hooks.

## Balance Targets
- Average season outcome near .500 with default roster.
- Financial pressure should appear by week 8-12 if no action is taken.
- One roster move should have visible impact within 2-3 simulated weeks.
