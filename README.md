# A11y Pomodoro

A small, keyboard-first Pomodoro timer built with React + Vite.

Designed to be simple for anyone to run, while still demonstrating accessibility best practices (focus management, aria-live announcements, and reduced-motion support).

## What this is for

- Students and developers who want a minimal Pomodoro timer that works well with keyboard-only navigation
- A small portfolio project showing practical accessibility patterns in React

## Features

- Focus / Break modes with configurable durations
- Keyboard shortcuts (no mouse required)
- Screen reader announcements via aria-live
- Settings lock while the timer is running
- Respects reduced motion for the progress animation

## Keyboard shortcuts

- Space: Start / Pause
- R: Reset the current mode
- M: Switch Focus ↔ Break

## Requirements

- Node.js (LTS recommended)
- npm (comes with Node)

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL shown in your terminal (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

Then open the preview URL shown in your terminal (usually `http://localhost:4173`).

## How to use

1. Press Start (or Space) to begin.
2. Press Pause (or Space) to pause.
3. Use Reset to restart the current mode.
4. Use Switch Mode (or M) to move between Focus and Break.

## Accessibility notes

- The app uses aria-live announcements for state changes (start/pause/reset/mode complete).
- Focus is moved back to the page title when a mode completes, so keyboard and screen reader users stay oriented.

## Author

Moayed Musa — https://github.com/TechYadd
