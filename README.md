# Equation Playground V3

A premium scientific simulation and mathematical visualization workspace — the evolution of Equation Playground V2 toward a professional-grade interactive scientific tool.

## ✨ What's New in V3

| Feature | Description |
|---------|-------------|
| **Workflow Tab** | Full scientific simulation engine — 12 built-in models (Hooke's Law, Projectile Motion, Ohm's Law, and more), animated metric cards, equation/variable editors |
| **Modular CSS** | Styling split into 9 focused files (tokens, controls, panels, graph, animations, simulate, variables, ai-panel, compare, workflow) |
| **Motion Animations** | Framer Motion v12 — metric card value transitions, panel reveals, tab switching, hover states |
| **Export System** | JSON, CSV, shareable URL (LZ-compressed), session save/restore |
| **History Drawer** | Snapshot your simulation state and restore it later |
| **Variable Locking** | Lock variables to prevent accidental changes during exploration |
| **Random Presets** | Randomize variable values within defined ranges |
| **React 19 + Vite 6** | Latest stable stack with Zustand v5 |
| **25 Tests** | Vitest test suite covering parser, engine, and derived values |

## 🚀 Quick Start

```bash
# 1. Install frontend dependencies
npm install

# 2. Start development server
npm run dev
# → http://localhost:5173
```

The app runs fully offline without AI features. To enable AI explanations:

```bash
# 3. Configure environment
cp .env.example .env
# Edit .env and set VITE_API_BASE_URL=http://localhost:5000

# 4. In a second terminal, start the AI backend
cd server
npm install
cp ../.env.example .env
# Edit server/.env and set ANTHROPIC_API_KEY=your_key_here
npm run dev
```

## 🗂️ Five Tabs

| Tab | Purpose |
|-----|---------|
| **Simulate** | Equation graph (17 graph types) + Canvas wave simulation |
| **Workflow** | Scientific simulation with 12 templates, animated metrics, export |
| **Compare** | Up to 4 side-by-side equation panels |
| **AI** | Plain-language explanation of your equation |
| **Library** | 50+ curated examples + your saved equations |

## 🧮 Simulation Models

Hooke's Law · Projectile Motion · Ohm's Law · Thin Lens · Compound Interest · Chemical Kinetics · Wave Speed · Fourier Series · Trig Functions · Poiseuille's Law · Water Tank · Custom Model

## 🌊 Wave Simulator

Real-time Canvas animation — up to 5 wave components with adjustable amplitude, frequency, and phase. Superposition rendered with cyan glow effect.

## 📦 Export Options

- **JSON** — Full model + simulation results
- **CSV** — Chart data as spreadsheet  
- **Share URL** — LZ-compressed model in URL query string
- **Session** — Save to localStorage for next visit

## 🧪 Tests

```bash
npm test              # Run all tests (25 tests)
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

## 🔧 Stack

React 19 · TypeScript 5 · Vite 6 · Zustand 5 · Motion 12 · mathjs 13 · Plotly.js 2 · Tailwind CSS 4 · Vitest 2

## 📁 Structure

```
src/
├── app/layout/       # MainLayout, LeftPanel, CenterPanel, HistoryPanel
├── app/tabs/         # SimulateTab, WorkflowTab, CompareTab, AITab, LibraryTab
├── features/
│   ├── equations/    # EquationEditor, equationStore, parser, compiler
│   ├── variables/    # VariableSliders
│   ├── visualization/# GraphRenderer, graphStore, graphEngine, graphTypes, graph-types/
│   ├── simulation/   # WaveSimulator, VariableControl, SimulationChart
│   │   ├── engine/   # waveEngine.ts
│   │   └── models/   # simulationStore.ts, waveStore.ts
│   ├── results/      # MetricCard, ResultPanel, derivedValues
│   ├── ai/           # aiService
│   └── export/       # ExportPanel
├── lib/              # simulationEngine, templates, exportUtils, useHistory
├── styles/           # 9 modular CSS files
├── types/            # Shared TypeScript interfaces
└── __tests__/        # Vitest test files
server/
├── index.ts          # Express server
└── routes/explain.ts # AI explanation endpoint
```
