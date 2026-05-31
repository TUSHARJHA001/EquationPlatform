import React, { useEffect, useRef, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Plotly from "plotly.js-dist-min";
import { GitCompare, Plus, RotateCcw, X } from "lucide-react";
import { getGraphTheme } from "../../features/visualization/graphTheme";
import { parseEquation } from "../../features/equations/equationParser";
import { buildTraces } from "../../features/visualization/graphEngine";
import { useGraphStore } from "../../features/visualization/graphStore";

const FONT = "Inter, JetBrains Mono, ui-sans-serif, sans-serif";

interface Panel {
  id: string;
  raw: string;
  expression: string;
  isValid: boolean;
  color: string;
}

let _pid = 1;
function makePanel(raw: string, color: string): Panel {
  const p = parseEquation(raw);
  return {
    id: `p${_pid++}`,
    raw,
    expression: p.expression,
    isValid: p.isValid,
    color,
  };
}

const PRESETS = [
  { raw: "y = sin(x)", color: "#22d3ee" },
  { raw: "y = cos(x)", color: "#818cf8" },
  { raw: "y = x^2", color: "#34d399" },
  { raw: "y = exp(-x^2)", color: "#fbbf24" },
  { raw: "y = log(abs(x)+1)", color: "#f87171" },
  { raw: "y = sin(x)/x", color: "#a78bfa" },
];

function MiniPlot({
  panel,
  range,
}: {
  panel: Panel;
  range: ReturnType<typeof useGraphStore.getState>["range"];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const init = useRef(false);
  const theme = getGraphTheme();

  const traces = useMemo(() => {
    if (!panel.isValid || !panel.expression) return [];
    return buildTraces(
      panel.expression,
      [] as any,
      "cartesian",
      range,
      panel.color,
      panel.raw.slice(0, 24),
    );
  }, [panel, range]);

  const layout = useMemo<Partial<Plotly.Layout>>(
    () => ({
      paper_bgcolor: "transparent",
      plot_bgcolor: "transparent",
      font: { family: FONT, size: 10, color: theme.textColor },
      showlegend: false,
      margin: { l: 36, r: 8, t: 16, b: 36 },
      hovermode: "closest",
      autosize: true,
      xaxis: {
        gridcolor: theme.gridColor,
        zeroline: true,
        zerolinecolor: theme.zeroLineColor,
        zerolinewidth: 1,
        tickfont: { size: 9, color: theme.tickColor },
        linecolor: "rgba(255,255,255,0.04)",
        tickformat: "g",
      },
      yaxis: {
        gridcolor: theme.gridColor,
        zeroline: true,
        zerolinecolor: theme.zeroLineColor,
        zerolinewidth: 1,
        tickfont: { size: 9, color: theme.tickColor },
        linecolor: "rgba(255,255,255,0.04)",
        tickformat: "g",
      },
    }),
    [theme],
  );

  useEffect(() => {
    if (!ref.current) return;
    Plotly.newPlot(ref.current, traces as any, layout, {
      responsive: true,
      displaylogo: false,
      displayModeBar: false,
    });
    init.current = true;
    return () => {
      if (ref.current) {
        Plotly.purge(ref.current);
        init.current = false;
      }
    };
  }, []);

  useEffect(() => {
    if (!ref.current || !init.current) return;
    Plotly.react(ref.current, traces as any, layout, {
      responsive: true,
      displaylogo: false,
      displayModeBar: false,
    });
  }, [traces, layout]);

  return (
    <div ref={ref} className="w-full h-full" style={{ minHeight: "200px" }} />
  );
}

export function CompareTab() {
  const { range } = useGraphStore();
  const [panels, setPanels] = useState<Panel[]>([
    makePanel("y = sin(x)", "#22d3ee"),
    makePanel("y = x^2", "#818cf8"),
  ]);

  const update = (id: string, raw: string) => {
    const p = parseEquation(raw);
    setPanels((prev) =>
      prev.map((panel) =>
        panel.id === id
          ? { ...panel, raw, expression: p.expression, isValid: p.isValid }
          : panel,
      ),
    );
  };

  const remove = (id: string) => {
    if (panels.length > 1) setPanels((p) => p.filter((x) => x.id !== id));
  };

  const add = () => {
    if (panels.length >= 4) return;
    const colors = ["#34d399", "#fbbf24", "#f87171", "#a78bfa", "#fb923c"];
    setPanels((p) => [
      ...p,
      makePanel("y = cos(x)", colors[p.length % colors.length]),
    ]);
  };

  const reset = () =>
    setPanels([
      makePanel("y = sin(x)", "#22d3ee"),
      makePanel("y = x^2", "#818cf8"),
    ]);

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{ background: "var(--bg-app)" }}
    >
      {/* Header */}
      <div
        className="shrink-0 px-5 py-3 border-b flex items-center justify-between"
        style={{ borderColor: "var(--border)", background: "var(--bg-panel)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: "var(--cyan-dim)",
              border: "1px solid rgba(34,211,238,0.2)",
            }}
          >
            <GitCompare size={14} style={{ color: "var(--cyan)" }} />
          </div>
          <div>
            <p
              className="text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Compare
            </p>
            <p className="text-[10px]" style={{ color: "var(--text-dim)" }}>
              Side-by-side visualization — up to 4 panels
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={reset}
            className="btn-ghost text-xs flex items-center gap-1"
          >
            <RotateCcw size={11} />
            Reset
          </button>
          {panels.length < 4 && (
            <button
              onClick={add}
              className="btn-secondary text-xs flex items-center gap-1.5 px-3 py-2"
            >
              <Plus size={12} />
              Add Panel
            </button>
          )}
        </div>
      </div>

      {/* Panel grid */}
      <div
        className={`flex-1 min-h-0 p-4 grid gap-4 overflow-auto scrollbar-dark ${panels.length <= 2 ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1 lg:grid-cols-2"}`}
      >
        <AnimatePresence>
          {panels.map((panel) => (
            <motion.div
              key={panel.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="compare-panel"
            >
              {/* Panel header */}
              <div className="compare-panel-header">
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{
                    background: panel.color,
                    boxShadow: `0 0 8px ${panel.color}60`,
                  }}
                />
                <input
                  value={panel.raw}
                  onChange={(e) => update(panel.id, e.target.value)}
                  className="compare-equation-input"
                  placeholder="y = sin(x)"
                  spellCheck={false}
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  {panel.isValid ? (
                    <span className="badge-ok">Valid</span>
                  ) : (
                    <span className="badge-err">Error</span>
                  )}
                  {panels.length > 1 && (
                    <button
                      onClick={() => remove(panel.id)}
                      className="btn-icon w-6 h-6"
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>
              </div>

              {/* Chart */}
              <div className="flex-1 relative">
                <div className="absolute inset-0 p-2">
                  <MiniPlot panel={panel} range={range} />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Quick presets */}
      <div
        className="shrink-0 border-t px-5 py-2.5 flex items-center gap-3 flex-wrap"
        style={{ borderColor: "var(--border)", background: "var(--bg-panel)" }}
      >
        <span className="text-xs" style={{ color: "var(--text-dim)" }}>
          Presets:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.raw}
            onClick={() => {
              if (panels.length < 4)
                setPanels((prev) => [...prev, makePanel(p.raw, p.color)]);
            }}
            className="text-xs font-mono px-2.5 py-1 rounded-lg border transition-all"
            style={{
              borderColor: "var(--border)",
              color: "var(--text-secondary)",
              background: "var(--bg-surface)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor =
                `${p.color}40`;
              (e.currentTarget as HTMLElement).style.color = p.color;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor =
                "var(--border)";
              (e.currentTarget as HTMLElement).style.color =
                "var(--text-secondary)";
            }}
          >
            {p.raw}
          </button>
        ))}
      </div>
    </div>
  );
}
