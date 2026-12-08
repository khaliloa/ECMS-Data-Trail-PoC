# ECMS: Data Trail — Version 2

Interactive, cheerful 2.5D workplace data-handling and ethics simulation built with **Vite** and vanilla ES modules.

## Architecture

- `index.html` — Vite entry shell
- `src/main.js` — Application bootstrap, screen flow, input handlers, and main loop
- `src/styles/main.css` — Corporate palette, upgraded HUD, 2.5D close-up scenes, and animations
- `src/art/characters.js` — Modular character SVG renderer & `portraitUrl` override hooks
- `src/audio/soundFX.js` — Web Audio API synthesizer for UI, notification, camera, and mission cues
- `src/data/missions.js` — Scenario, dialogue, document-retention, and debrief data for all 5 missions
- `src/state/gameState.js` — Centralized game, player, and camera state management
- `src/state/scoring.js` — Silent background scoring engine & database/leaderboard integration hooks
- `src/engine/camera.js` — Smooth hybrid 2D map-to-2.5D close-up zoom camera controller
- `src/engine/officeMap.js` — HiDPI 2D office canvas renderer with lighting, shadows, and animated props
- `src/ui/notifications.js` — Microsoft Teams & Corporate Email style desktop notifications
- `src/ui/hud.js` — High-contrast mission header & 5-step progression tracker
- `src/ui/instructions.js` — Visual-first quick-start controls modal
- `src/ui/closeups.js` — Perspective-rich 2.5D close-up backdrop stage with subtle pointer parallax
- `src/ui/missionsUI.js` — Interactive non-quiz workflows for Missions 01–05

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

Production assets are output to `dist/`, ready for static hosting (e.g., Vercel via `vercel.json`).

## Customising Character Artwork

In `src/art/characters.js`, set `portraitUrl` on any entry in `CHARACTER_ASSETS` (`amir`, `mei`, `raju`, `sam`) to swap in custom PNG/SVG portraits without changing gameplay logic.

## Leaderboard & Database Score Integration

Scoring runs silently in `src/state/scoring.js` (no marks or leaderboard are shown on the game UI):

- **Winning streak step**: `+10` marks added for each consecutive correct action (`currentStreak` increments).
- **Incorrect answer**: `-10` marks deducted and `currentStreak` resets to `0`.
- **Speed + Perfect Bonus**: `+10` extra marks if `wrongCount === 0` and completion time is `<= 90,000 ms` (1 minute 30 seconds).
- **Score floor**: `totalScore` is floored at `0` (while `rawScore` is also preserved in the payload).

When Mission 05 completes, `finalizeRun()` emits the score payload via:
1. `localStorage` keys `ecms_data_trail_latest_score` and `ecms_data_trail_score_history`.
2. Browser custom event `ecms:score-finalized` (`event.detail`).
3. `window.parent.postMessage({ type: 'ECMS_DATA_TRAIL_SCORE', payload }, '*')` when hosted inside an iframe.
4. Optional `POST` request to `import.meta.env.VITE_SCORE_API_URL` if configured.
5. Helper object `window.ECMSDataTrailScore.getLatestScore()`.

