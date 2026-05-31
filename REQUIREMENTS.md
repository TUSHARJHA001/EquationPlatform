# Requirements — Equation Playground V3

## Functional Requirements

### FR-1: Equation Mode (Simulate Tab)
- FR-1.1: User can type any mathematical equation in `y = f(x)` format
- FR-1.2: Letters other than `x`, `pi`, `e` are auto-detected as variables and get slider controls
- FR-1.3: Sliders allow real-time graph update without re-rendering the Plotly container
- FR-1.4: Graph type can be changed from a dropdown (17 types supported)
- FR-1.5: X-axis range and resolution are configurable
- FR-1.6: Derived values panel shows: y-intercept, max, min, slope at 0, zero crossings
- FR-1.7: Invalid expressions show inline error; graph shows error overlay

### FR-2: Wave Simulation (Simulate Tab)
- FR-2.1: Canvas-based wave simulation renders at ≥30 FPS on modern hardware
- FR-2.2: Up to 5 simultaneous wave components
- FR-2.3: Each component has adjustable amplitude (0–3), frequency (0.1–10 Hz), phase (0–2π)
- FR-2.4: Components can be individually toggled on/off
- FR-2.5: Play/Pause/Reset controls work correctly
- FR-2.6: Playback speed is adjustable from 0.1× to 4×

### FR-3: Scientific Workflow (Workflow Tab)
- FR-3.1: At least 10 built-in simulation templates from different domains
- FR-3.2: Template loads variables, equations, and chart configuration
- FR-3.3: Variables have: value, min, max, step, unit, label, lock, and randomize controls
- FR-3.4: Equations show live validation feedback
- FR-3.5: Metric cards display current output values with animated transitions
- FR-3.6: Chart regenerates immediately on any variable change
- FR-3.7: Simulation history stores up to 50 snapshots
- FR-3.8: Snapshots can be restored from the history drawer

### FR-4: Comparison (Compare Tab)
- FR-4.1: Up to 4 side-by-side equation panels
- FR-4.2: Each panel has an editable equation with live validation
- FR-4.3: Each panel renders independently via Plotly
- FR-4.4: Quick-load presets available at bottom
- FR-4.5: Panels can be added and removed

### FR-5: AI Explanation (AI Tab)
- FR-5.1: Pressing "AI Explain" sends equation to backend and displays 4-section response
- FR-5.2: App works fully without AI backend configured
- FR-5.3: Loading state shown while request is in flight
- FR-5.4: Stale-equation warning shown when equation changes after explanation

### FR-6: Library (Library Tab)
- FR-6.1: Curated examples organized by category (≥40 equations)
- FR-6.2: Categories are collapsible
- FR-6.3: Loading an example switches to Simulate tab and loads the equation
- FR-6.4: Saved equations show name, tags, use count, date
- FR-6.5: Saved equations can be searched by name, expression, or tag

### FR-7: Export & Sharing
- FR-7.1: Export simulation model as JSON
- FR-7.2: Export chart data as CSV
- FR-7.3: Copy shareable URL (model encoded in query string, survives page reload)
- FR-7.4: Save session to localStorage, auto-loaded on next visit

## Non-Functional Requirements

### Performance
- NFR-P1: Graph re-renders complete in ≤200ms on a modern laptop
- NFR-P2: Wave animation runs at ≥30 FPS at default resolution
- NFR-P3: App initial load ≤5s on a 4G connection

### Usability
- NFR-U1: Application is usable without any AI/backend configuration
- NFR-U2: All interactive elements have hover states
- NFR-U3: Equation validation feedback appears within 100ms of typing

### Reliability
- NFR-R1: Invalid equations never crash the application
- NFR-R2: Division-by-zero in simulation returns error flag, not exception
- NFR-R3: Session/history data loss from localStorage errors is handled gracefully

### Maintainability
- NFR-M1: No file exceeds 350 lines
- NFR-M2: CSS is split into ≥8 focused files
- NFR-M3: Each Zustand store owns exactly one domain
- NFR-M4: `eval()` is never used for expression evaluation

### Browser Support
- NFR-B1: Chrome 120+, Firefox 120+, Safari 17+, Edge 120+
- NFR-B2: Minimum viewport: 1024px wide (desktop-first layout)
