# ZenTimer

A calm, minimalist countdown timer with animated progress ring for focused productivity sessions

Built with [Builddy](https://builddy.dev) — AI-powered app builder using GLM 5.1.

## Features

- Animated circular progress ring with smooth depletion
- Preset timer buttons for 1, 5, 10, and 25 minutes
- Custom duration input via clickable time display
- Keyboard shortcuts for hands-free control
- Session tracking with completion count and statistics
- Sound notification on timer completion
- Dark mode by default with calming color palette
- Session history with daily/weekly stats

## Quick Start

### Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000

### Docker

```bash
docker compose up
```

### Deploy to Railway/Render

1. Push this directory to a GitHub repo
2. Connect to Railway or Render
3. It auto-detects the Dockerfile
4. Done!

## Tech Stack

- **Frontend**: HTML/CSS/JS + Tailwind CSS
- **Backend**: Express.js
- **Database**: SQLite
- **Deployment**: Docker