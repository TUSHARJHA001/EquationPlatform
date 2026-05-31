import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Activity, Waves } from "lucide-react";
import { GraphRenderer } from "../../features/visualization/GraphRenderer";
import { ResultPanel } from "../../features/results/ResultPanel";
import { WaveSimulator } from "../../features/simulation/WaveSimulator";
import { useGraphStore } from "../../features/visualization/graphStore";
import { useEquationStore } from "../../features/equations/equationStore";
import { useUIStore } from "../../features/visualization/uiStore";
import { GRAPH_TYPES } from "../../features/visualization/graphTypes";
import type { GraphType } from "../../types";

export function SimulateTab() {
  const { graphType, setGraphType, range, setRange, showGrid, toggleGrid } =
    useGraphStore();
  const { activeColor, setActiveColor } = useEquationStore();
  const { simulateMode, setSimulateMode } = useUIStore();

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{ background: "var(--bg-app)" }}
    >
      {/* Toolbar */}
      <div className="simulate-toolbar shrink-0">
        <div className="mode-toggle">
          <button
            onClick={() => setSimulateMode("graph")}
            className={`mode-toggle-btn ${simulateMode === "graph" ? "active" : ""}`}
          >
            <Activity size={12} />
            Graph
          </button>
          <button
            onClick={() => setSimulateMode("wave")}
            className={`mode-toggle-btn ${simulateMode === "wave" ? "active" : ""}`}
          >
            <Waves size={12} />
            Wave Sim
          </button>
        </div>

        {simulateMode === "graph" && (
          <>
            <div
              className="w-px h-4 mx-1"
              style={{ background: "var(--border)" }}
            />
            <select
              value={graphType}
              onChange={(e) => setGraphType(e.target.value as GraphType)}
              className="input text-xs py-1.5 px-2.5"
            >
              {GRAPH_TYPES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.icon} {g.label}
                </option>
              ))}
            </select>
            <div
              className="flex items-center gap-1.5 text-xs"
              style={{ color: "var(--text-dim)" }}
            >
              <span className="font-mono">x:</span>
              <input
                type="number"
                value={range.xMin}
                onChange={(e) =>
                  setRange({ xMin: parseFloat(e.target.value) || -10 })
                }
                className="input-mono w-16 py-1"
              />
              <span style={{ color: "var(--text-dim)" }}>→</span>
              <input
                type="number"
                value={range.xMax}
                onChange={(e) =>
                  setRange({ xMax: parseFloat(e.target.value) || 10 })
                }
                className="input-mono w-16 py-1"
              />
            </div>
            <select
              value={range.resolution}
              onChange={(e) =>
                setRange({ resolution: parseInt(e.target.value) })
              }
              className="input text-xs py-1.5 px-2.5"
            >
              {[100, 200, 400, 600, 1000].map((n) => (
                <option key={n} value={n}>
                  {n} pts
                </option>
              ))}
            </select>
            <button
              onClick={toggleGrid}
              className={`btn-ghost text-xs px-2.5 py-1.5 rounded-lg ${showGrid ? "" : "opacity-50"}`}
            >
              Grid
            </button>
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-xs" style={{ color: "var(--text-dim)" }}>
                Color
              </span>
              <input
                type="color"
                value={activeColor}
                onChange={(e) => setActiveColor(e.target.value)}
                className="w-7 h-7 rounded-lg border cursor-pointer"
                style={{
                  borderColor: "var(--border)",
                  background: "transparent",
                }}
              />
            </div>
          </>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {simulateMode === "graph" ? (
            <motion.div
              key="graph"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex-1 min-h-0 flex flex-col"
            >
              <div
                className="shrink-0 px-4 py-2 border-b"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--bg-app)",
                }}
              >
                <ResultPanel />
              </div>
              <div className="flex-1 min-h-0 p-4">
                <div className="graph-container w-full h-full rounded-2xl">
                  <GraphRenderer />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="wave"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex-1 min-h-0 p-4 overflow-auto scrollbar-dark"
            >
              <WaveSimulator />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
