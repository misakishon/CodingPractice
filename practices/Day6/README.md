# Day 6 — Swiss Kinetic Editorial Concept & Custom Skill

This folder contains both the **live interactive concept design** inspired by `20261215-0956-44.2530269.mp4` and the **reusable Antigravity custom skill** extracted from it.

## Folder Structure

```text
Day6/
├── concept-design/                     # Live interactive concept page (zero build / zero external CDN)
│   ├── index.html
│   ├── styles.css
│   └── js/
│       ├── main.js                     # Preloader, SVG ink-blot reveals, stepped menu, awards, clock, magnetic UI
│       ├── fluid-cursor.js             # Hero dual-layer liquid cursor trail showcase reveal
│       ├── orbital-gallery.js          # 3D Fibonacci orbital sphere gallery ("Work 24-26")
│       ├── sculpture-portrait.js       # Generative iridescent portrait sculpture inside split live clock
│       └── artwork-factory.js          # High-contrast procedural studio mockups & award badges
├── skills/
│   └── swiss-kinetic-editorial/        # Reusable custom Antigravity skill package
│       ├── SKILL.md
│       ├── references/
│       │   ├── design-system.md
│       │   └── motion-primitives.md
│       └── examples/
│           └── starter-tokens.css
└── 20261215-0956-44.2530269.mp4        # Original visual reference video
```

## 1. Previewing the Concept Design

Because `concept-design/index.html` uses native ES modules (`type="module"`), serve it via any lightweight local HTTP server (for example PHP or Python):

```powershell
# Using PHP (already installed)
php -S localhost:8086 -t "C:\TrainAi\OnlineConsolePHp\practices\Day6\concept-design"

# Or using Python
python -m http.server 8086 --directory "C:\TrainAi\OnlineConsolePHp\practices\Day6\concept-design"
```

Then open `http://localhost:8086` in your browser.

## 2. Activating the Custom Skill in Antigravity

Antigravity automatically discovers skills inside either:
- **Workspace-scoped**: `<workspace-root>\.agents\skills\swiss-kinetic-editorial\`
- **Global (all projects)**: `C:\Users\<YourUser>\.gemini\config\skills\swiss-kinetic-editorial\`

Copy the `skills\swiss-kinetic-editorial` folder into either location to activate it automatically on future sessions.
