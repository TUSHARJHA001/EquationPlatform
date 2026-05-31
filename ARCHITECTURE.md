# Architecture — Equation Playground V3

## Overview

Equation Playground V3 is a single-page React application using a feature-based folder structure with Zustand for state management, Plotly.js for analytical graphs, Canvas 2D for animated simulations, and mathjs for safe mathematical evaluation.

## Core Design Principles

1. **No `eval()`** — All equations are parsed and evaluated by mathjs. Never raw JS eval.
2. **Feature modules** — Each major domain (equations, visualization, simulation) owns its store, components, and utilities.
3. **Dual rendering** — Plotly handles analytical/static charts; Canvas handles real-time animated simulations.
4. **Zustand stores are small** — Each store owns one domain. No mega-store.
5. **Modular CSS** — 9 CSS files, each under 150 lines, covering one concern.
6. **Motion is additive** — Animations enhance but never block. All motion is `prefers-reduced-motion` compatible via CSS.

## State Management

```
┌─────────────────────┐  ┌─────────────────────────┐  ┌──────────────────┐
│   equationStore      │  │    simulationStore       │  │    uiStore       │
│ (Zustand + persist)  │  │  (Zustand + persist)     │  │   (Zustand)      │
│                      │  │                          │  │                  │
│ activeRaw            │  │ model: SimulationModel   │  │ activeTab        │
│ activeExpression     │  │ result: SimulationResult │  │ simulateMode     │
│ activeVariables[]    │  │ history: HistoryEntry[]  │  │ saveDialogOpen   │
│ saved: SavedEq[]     │  │                          │  │ exportDialogOpen │
└─────────────────────┘  └─────────────────────────┘  └──────────────────┘

┌─────────────────────┐  ┌─────────────────────────┐
│    graphStore        │  │     waveStore            │
│ (Zustand + persist)  │  │    (Zustand)             │
│                      │  │                          │
│ graphType            │  │ time, isRunning          │
│ range                │  │ config.components[]      │
│ showGrid             │  │ config.timeScale         │
└─────────────────────┘  └─────────────────────────┘
```

**Persistence:**
- `equationStore` → persists `saved[]` (user equation library)
- `graphStore` → persists `graphType`, `range`, `showGrid`
- `simulationStore` → persists `history[]` (simulation snapshots)
- `waveStore` — ephemeral (not persisted)
- `uiStore` — ephemeral (not persisted)

## Equation Processing Pipeline

```
User types "y = a * sin(b * x)"
       │
       ▼
equationParser.ts
  normalizeExpression()  →  strips "y =", handles implicit multiplication
  extractVariables()     →  AST traversal, finds ["a", "b"]
  parseEquation()        →  compiles + validates, returns ParsedEquation
       │
       ▼
equationStore.setRawInput()
  builds SimpleVariable[] sliders for ["a", "b"]
       │
       ▼
graphEngine.buildTraces()
  selects trace builder for graphType
  calls equationCompiler.sampleExpression()
  returns PlotlyTrace[]
       │
       ▼
GraphRenderer → Plotly.react() (no re-init, just data update)
```

## Simulation Pipeline

```
User selects template / edits equations
       │
       ▼
simulationStore.runSim()
       │
       ▼
simulationEngine.runSimulation(model)
  builds scope from variable values
  evaluates each equation with mathjs
  sweeps x-axis variable for chart data
  returns { metrics[], data[] }
       │
       ▼
WorkflowTab
  MetricCard[] ← animated value transitions (Motion)
  SimulationChart ← Plotly trace rebuild
```

## Rendering Architecture

```
┌──────────────────────────────────────────────────────┐
│                  Rendering Decisions                  │
├──────────────────────┬───────────────────────────────┤
│ Plotly.js            │ Canvas 2D                     │
│                      │                               │
│ Equation graphs      │ Wave simulation               │
│ Simulation charts    │ (requestAnimationFrame loop)  │
│ Compare panels       │                               │
│ All 17 graph types   │                               │
│ Static/interactive   │ Real-time / animated          │
└──────────────────────┴───────────────────────────────┘
```

**Why not Canvas for everything?** Plotly provides built-in zoom, pan, tooltip, export, and responsive layout for free. Canvas gives per-frame control needed for wave animation but requires manual implementation of all interactions.

## CSS Architecture

| File | Responsibility |
|------|---------------|
| `tokens.css` | CSS custom properties (colors, radii, shadows, transitions) |
| `base.css` | Body, reset, ::selection, :focus-visible |
| `panels.css` | Surface classes, scrollbars, dividers |
| `controls.css` | Buttons, inputs, sliders, tabs, badges |
| `graph.css` | Graph container, canvas, sim-badge, wave-controls |
| `animations.css` | @keyframes, utility animation classes |
| `simulate.css` | Simulate-tab toolbar, mode toggle |
| `variables.css` | Variable cards, equation textarea, unit input |
| `ai-panel.css` | AI section colors, layout |
| `compare.css` | Compare panel layout |
| `workflow.css` | Model cards, metric values, section headers |

## Component Hierarchy

```
App
└── MainLayout
    ├── LeftPanel
    │   ├── EquationEditor
    │   ├── VariableSliders
    │   └── SaveDialog (portal)
    ├── CenterPanel
    │   ├── [nav tabs]
    │   ├── SimulateTab
    │   │   ├── ResultPanel
    │   │   ├── GraphRenderer (Plotly)
    │   │   └── WaveSimulator (Canvas)
    │   ├── WorkflowTab
    │   │   ├── TemplateSelector
    │   │   ├── VariableControl[] (Motion)
    │   │   ├── MetricCard[] (Motion)
    │   │   └── SimulationChart (Plotly)
    │   ├── CompareTab
    │   │   └── MiniPlot[] (Plotly)
    │   ├── AITab
    │   └── LibraryTab
    ├── HistoryPanel (slide-out drawer)
    └── ExportPanel (modal)
```

## Server Architecture

A lightweight Express server proxies AI requests to Anthropic's Claude API. It is completely optional — the frontend works without it.

```
POST /api/explain
  body: { prompt: string }
  → Claude API (claude-sonnet-4-5)
  → returns { intuition, behavior, variables, realWorld }
```

The server is intentionally simple: no database, no auth, stateless.

## Key Libraries

| Library | Version | Purpose |
|---------|---------|---------|
| React | 19 | UI framework |
| Vite | 6 | Build tool + dev server |
| TypeScript | 5.8 | Type safety |
| Zustand | 5 | State management |
| Motion | 12 | Animations (motion/react) |
| mathjs | 13 | Safe math expression evaluation |
| Plotly.js | 2.35 | Interactive charts |
| Tailwind CSS | 4 | Utility CSS |
| lz-string | 1.5 | URL compression for sharing |
| Vitest | 2 | Test runner |
