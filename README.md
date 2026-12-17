# Daymark

A calm, personal event-scheduling calendar built with Vite, React, TypeScript, Tailwind CSS, and shadcn/ui.

## Features

- **Month, week, and agenda views** for planning at different levels of detail.
- **Create, edit, and delete events** with title, date, time, all-day toggle, priority, location, and notes.
- **Day timeline** with previous/next navigation and a live "today" indicator in week view.
- **Priority levels** - High (red), Medium (blue), and Low (green) - with color-coded events and one-click filters.
- **Search** across event titles, locations, notes, and priority levels.
- **Local persistence** - events, theme, and preferred view are saved in `localStorage`.
- **Light and dark themes**, keyboard shortcuts, and responsive layouts with a mobile sidebar.
- **Shadcn UI** components (Base UI primitives): dialog, sheet, calendar, popover, select, switch, alert dialog, tooltip, sonner, and more.

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Scripts

```bash
npm run dev      # start the Vite dev server
npm run build    # type-check and create a production build
npm run preview  # preview the production build
npm run lint     # run oxlint
```

## Keyboard shortcuts

| Key            | Action        |
|----------------|---------------|
| `N`            | New event     |
| `T`            | Jump to today |
| `M`            | Month view    |
| `W`            | Week view     |
| `A`            | Agenda view   |
| `Ctrl/Cmd + K` | Focus search  |
| `/`            | Focus search  |
| `Esc`          | Clear search  |

Add or delete events freely - everything is stored locally in your browser.
