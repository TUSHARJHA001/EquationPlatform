# Contributing — Equation Playground V3

Thank you for your interest in contributing! This document covers development workflow, code standards, and how to add new features.

## Development Setup

```bash
git clone <repo-url>
cd equation-playground-v3
npm install
npm run dev
```

Run tests before any commit:
```bash
npm test
```

---

## Project Conventions

### File Naming
- React components: `PascalCase.tsx` (e.g., `MetricCard.tsx`)
- Utilities, stores, hooks: `camelCase.ts` (e.g., `equationStore.ts`, `waveEngine.ts`)
- CSS modules: `kebab-case.css` (e.g., `ai-panel.css`)
- Test files: `*.test.ts` or `*.test.tsx` in `src/__tests__/`

### TypeScript
- All props interfaces are defined inline or in the relevant feature's file
- Shared types belong in `src/types/index.ts`
- Avoid `any` — use `unknown` with type narrowing
- Prefer explicit return types on exported functions

### Components
- Keep components under 300 lines. Split if larger.
- Animation goes through `motion/react` — never raw CSS animation on interactive elements unless it's a keyframe utility from `animations.css`
- Don't import CSS files from components — all styles are global via `index.css`

### State Management
- One Zustand store per domain (equations, simulation, graph, wave, ui)
- Derived values belong in `useMemo`, not the store
- Stores should not import from each other — components compose them

### CSS
- All new styles go into the appropriate module in `src/styles/`
- Use CSS custom properties (`var(--cyan)`) rather than hardcoded colors
- Never use `!important`
- Keep selector specificity low — prefer class names

---

## Adding a New Graph Type

1. Add the type to the `GraphType` union in `src/types/index.ts`
2. Create a trace builder in `src/features/visualization/graph-types/yourType.ts`:
   ```typescript
   export function buildYourTypeTrace(
     expression: string,
     variables: SimpleVariable[],
     range: GraphRange,
     color: string,
     name: string,
   ): PlotlyTrace { ... }
   ```
3. Import and add a case in `src/features/visualization/graphEngine.ts`
4. Add metadata in `src/features/visualization/graphTypes.ts` (GRAPH_TYPES array)

---

## Adding a New Simulation Template

1. Open `src/lib/templates.ts`
2. Add a new entry to the `TEMPLATES` array following the `SimulationModel` interface:
   ```typescript
   {
     id: 'my-new-model',
     name: 'My Model',
     description: 'What it does...',
     variables: [...],
     equations: [...],
     chartConfig: {
       type: 'line',
       xAxis: { variableId: 'x', label: 'X axis label', min: 0, max: 10, points: 100 },
       yAxes: ['OutputName'],
     },
   }
   ```
3. Add the `id` to the relevant category in `WorkflowTab.tsx`'s `TemplateSelector`

---

## Adding Tests

Test files live in `src/__tests__/`. Use Vitest:

```typescript
import { describe, it, expect } from 'vitest';
import { myFunction } from '../features/myFeature/myModule';

describe('myFunction', () => {
  it('does what it should', () => {
    expect(myFunction(input)).toBe(expected);
  });
});
```

Run: `npm test`

Guidelines:
- Test pure functions (parsers, engines, utils) — not UI components
- Each test should be independent (no shared mutable state)
- Aim for meaningful assertions, not just coverage numbers

---

## Pull Request Checklist

- [ ] `npm test` passes (25+ tests, no regressions)
- [ ] `npm run build` succeeds with no errors
- [ ] No new `any` type annotations
- [ ] New CSS uses `var(--token)` not hardcoded colors
- [ ] New files follow naming conventions
- [ ] Commit message is descriptive: `feat: add isosurface graph type`

---

## Commit Message Format

```
<type>: <short description>

[optional body]
```

Types: `feat` | `fix` | `refactor` | `style` | `test` | `docs` | `chore`

Examples:
```
feat: add spring-damper simulation template
fix: wave simulator canvas not scaling on HiDPI
refactor: split WorkflowTab into smaller components
test: add equationCompiler edge case tests
docs: update ARCHITECTURE.md with export flow
```
