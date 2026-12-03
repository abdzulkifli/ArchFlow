# ArchFlow

ArchFlow is a visual learning platform for understanding system design,
software architecture, APIs, cloud platforms, data engineering, and AI
systems.

The app presents technical ideas as guided, animated lessons with diagrams,
interactive steps, progress tracking, search, theme switching, and responsive
course navigation.

## Features

- Step-by-step system design lessons
- Interactive architecture diagrams
- Animated request and data flows
- Performance and reliability HUD metrics
- Course progress tracking
- Searchable lessons and concepts
- Light and dark themes
- Responsive desktop and mobile layouts

## Run locally

```sh
python3 tools/serve.py 8000
```

Open <http://localhost:8000/app/>.

## Project structure

- `app/data.js` — course modules, lessons, diagrams, and step content
- `app/app.js` — routing, rendering, progress, search, and interactions
- `app/styles.css` — application styling and responsive layout
- `app/index.html` — application shell
- `tools/serve.py` — dependency-free local server

## Credits

Curated and developed by **Abdullah Zulkifli**.
