# Installation Guide — Equation Playground V3

## Requirements

| Tool | Minimum Version | Notes |
|------|----------------|-------|
| Node.js | 20.0.0 | LTS recommended. Check: `node -v` |
| npm | 10.0.0 | Comes with Node. Check: `npm -v` |
| Git | Any | For cloning |

## 1. Clone / Unzip

```bash
# Option A: Clone from Git
git clone <repo-url> equation-playground-v3
cd equation-playground-v3

# Option B: Unzip archive
unzip equation-playground-v3.zip
cd equation-playground-v3
```

## 2. Install Frontend Dependencies

```bash
npm install
```

This installs React 19, Vite 6, Motion 12, Zustand 5, mathjs, Plotly.js, Tailwind CSS 4, and all dev tools (TypeScript, Vitest).

Expected output: `added N packages in Xs`

## 3. Environment Configuration (Optional)

The app runs fully without environment variables. AI explanations require a backend:

```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_API_BASE_URL=http://localhost:5000
```

## 4. Start Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser. The dev server has HMR — changes in `src/` reload instantly.

## 5. AI Backend Setup (Optional)

The AI explanation feature in the **AI tab** requires a running backend with an Anthropic API key.

```bash
cd server
npm install
```

Create `server/.env`:
```
ANTHROPIC_API_KEY=sk-ant-...your-key...
PORT=5000
CORS_ORIGIN=http://localhost:5173
```

```bash
npm run dev
```

The backend runs on http://localhost:5000. Test it:
```bash
curl http://localhost:5000/health
# → {"status":"ok","version":"3.0.0","timestamp":"..."}
```

## 6. Run Tests

```bash
npm test
# 25 tests, 3 test files — should all pass
```

## 7. Production Build

```bash
npm run build
# Output in dist/
npm run preview
# Preview production build at http://localhost:4173
```

## Troubleshooting

**Port in use:**
```bash
npm run dev -- --port 3000
```

**Node version mismatch:**
```bash
nvm install 20
nvm use 20
```

**CSS not applying:** Tailwind CSS v4 requires `@tailwindcss/vite` plugin. This is pre-configured in `vite.config.ts`.

**Motion animations missing:** Ensure `motion` package is installed (`npm install` in root). The project uses `motion/react` (Motion v12).

**Build size warning:** The chunk size warning (~5.7MB) is expected — Plotly.js is large. For production, consider lazy-loading the graph module. The warning does not affect functionality.
