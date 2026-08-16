# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

**Agenda 24h** is a React + Vite single-page app that displays the day's tasks on a circular
24-hour arc. Tasks are positioned by time-of-day angle, colored/sized by urgency, and the
current work shift (quart de travail) is highlighted as a band on the arc. Everything is
client-side; state persists to `localStorage`, there is no backend.

## Commands

```bash
npm install       # install dependencies
npm run dev       # start Vite dev server (http://localhost:5173)
npm run build     # production build to dist/
npm run preview   # preview the production build
npm run lint      # eslint over the project (dist/ and node_modules/ excluded)
```

There is no test suite configured yet.

## Architecture

- `src/utils/time.js` — pure helpers: time↔minutes↔angle conversions, SVG arc-path generation
  (`describeArc`, handles shifts that cross midnight), shift-membership check
  (`isWithinShift`), and urgency-based task sorting (`sortTasks`). Urgency levels
  (`haute`/`moyenne`/`basse`) and shift presets (`jour`/`soir`/`nuit`/`personnalise`) are
  defined here as the single source of truth for colors/weights/time ranges.
- `src/components/ClockArc.jsx` — the SVG 24h dial: hour ticks, shift band, current-time
  needle, and one marker per task placed by angle (`timeToAngle`) with a hover tooltip.
- `src/components/ShiftSelector.jsx` — preset buttons (Jour/Soir/Nuit) plus custom start/end
  time inputs when "Personnalisé" is selected.
- `src/components/TaskForm.jsx` — add-task form (title, time, urgency).
- `src/components/TaskList.jsx` — list view of tasks sorted by urgency then time, with
  done/delete controls and an "hors quart" badge for tasks outside the active shift.
- `src/App.jsx` — top-level state: `tasks` and `shiftState` (both persisted to
  `localStorage` under `agenda24h.tasks` / `agenda24h.shift`), a live `now` clock ticking
  every 30s, and an optional filter to show only tasks within the current shift. Wires the
  components above together.

Data model for a task: `{ id, title, time: "HH:mm", urgency: "haute"|"moyenne"|"basse", done }`.
The app is single-day by design (no date field on tasks) — it always represents "today".
