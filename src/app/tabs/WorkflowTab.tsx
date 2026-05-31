import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  RotateCcw,
  Plus,
  Trash2,
  Play,
  History,
  FlaskConical,
  Save,
  ChevronDown,
} from "lucide-react";
import { useSimStore } from "../../features/simulation/models/simulationStore";
import { useUIStore } from "../../features/visualization/uiStore";
import { MetricCard } from "../../features/results/MetricCard";
import { VariableControl } from "../../features/simulation/VariableControl";
import { SimulationChart } from "../../features/simulation/SimulationChart";
import { TEMPLATES } from "../../lib/templates";
import { validateExpression } from "../../lib/simulationEngine";
import type { ChartType } from "../../types";

function TemplateSelector() {
  const { model, setModel } = useSimStore();
  const [open, setOpen] = useState(false);
  const categories = [
    {
      label: "Physics",
      ids: ["hookes-law", "projectile-motion", "poiseuille-flow", "thin-lens"],
    },
    { label: "Electronics", ids: ["ohms-law"] },
    { label: "Waves & Signal", ids: ["wave-speed", "fourier-series"] },
    { label: "Mathematics", ids: ["trig-functions"] },
    { label: "Chemistry", ids: ["chemical-kinetics"] },
    { label: "Finance", ids: ["compound-interest"] },
    { label: "Engineering", ids: ["water-tank"] },
    { label: "Custom", ids: ["custom-model"] },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-xl border text-left"
        style={{
          borderColor: "var(--border)",
          background: "var(--bg-surface)",
        }}
      >
        <FlaskConical size={13} style={{ color: "var(--cyan)" }} />
        <span
          className="text-sm font-medium flex-1 truncate"
          style={{ color: "var(--text-primary)" }}
        >
          {model.name}
        </span>
        <ChevronDown
          size={12}
          style={{
            color: "var(--text-dim)",
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 0.2s",
          }}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -8, scaleY: 0.95 }}
            transition={{ duration: 0.18 }}
            className="absolute top-full mt-1 left-0 right-0 z-40 rounded-xl border overflow-hidden shadow-lg"
            style={{
              borderColor: "var(--border)",
              background: "var(--bg-elevated)",
            }}
          >
            <div className="max-h-64 overflow-y-auto scrollbar-dark p-1">
              {categories.map((cat) => {
                const templates = TEMPLATES.filter((t) =>
                  cat.ids.includes(t.id),
                );
                if (!templates.length) return null;
                return (
                  <div key={cat.label}>
                    <div className="section-header px-2 py-1.5">
                      {cat.label}
                    </div>
                    {templates.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          setModel(JSON.parse(JSON.stringify(t)));
                          setOpen(false);
                        }}
                        className={`model-card ${model.id === t.id ? "active" : ""}`}
                      >
                        <div className="model-card-name">{t.name}</div>
                        <div className="model-card-desc">{t.description}</div>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function WorkflowTab() {
  const {
    model,
    result,
    resetToTemplate,
    runSim,
    setVariableValue,
    setVariableMeta,
    toggleVariableLock,
    randomizeVariable,
    updateEquation,
    addEquation,
    removeEquation,
    saveToHistory,
  } = useSimStore();
  const { setHistoryOpen, setExportDialog } = useUIStore();
  const [addVarName, setAddVarName] = useState("");
  const [addEqName, setAddEqName] = useState("");
  const [showAddEq, setShowAddEq] = useState(false);

  const varNames = model.variables.map((v) => v.name);

  return (
    <div
      className="flex h-full overflow-hidden"
      style={{ background: "var(--bg-app)" }}
    >
      {/* Left controls */}
      <div
        className="w-72 shrink-0 flex flex-col h-full border-r overflow-hidden"
        style={{ borderColor: "var(--border)", background: "var(--bg-panel)" }}
      >
        {/* Header */}
        <div
          className="shrink-0 px-4 pt-4 pb-3 border-b space-y-3"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center justify-between">
            <span className="section-header">Model</span>
            <div className="flex items-center gap-1">
              <button
                onClick={resetToTemplate}
                className="btn-icon w-7 h-7"
                title="Reset to template"
              >
                <RotateCcw size={12} />
              </button>
              <button
                onClick={() => setHistoryOpen(true)}
                className="btn-icon w-7 h-7"
                title="History"
              >
                <History size={12} />
              </button>
              <button
                onClick={() => setExportDialog(true)}
                className="btn-icon w-7 h-7"
                title="Export"
              >
                <Save size={12} />
              </button>
            </div>
          </div>
          <TemplateSelector />
          <p
            className="text-[10px] leading-relaxed"
            style={{ color: "var(--text-dim)" }}
          >
            {model.description}
          </p>
        </div>

        {/* Variables */}
        <div className="flex-1 overflow-y-auto scrollbar-dark px-4 py-3 space-y-3">
          <div className="section-header">Variables</div>
          {model.variables.map((v, i) => (
            <motion.div
              key={v.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <VariableControl
                variable={v}
                onChange={setVariableValue}
                onMeta={setVariableMeta}
                onLock={toggleVariableLock}
                onRandomize={randomizeVariable}
              />
            </motion.div>
          ))}

          {/* Equations */}
          <div className="section-header mt-2">Equations</div>
          {model.equations.map((eq) => {
            const validation = validateExpression(eq.expression, varNames);
            return (
              <motion.div
                key={eq.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="surface-card p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: eq.color }}
                  />
                  <input
                    type="text"
                    value={eq.outputName}
                    onChange={(e) =>
                      updateEquation(eq.id, { outputName: e.target.value })
                    }
                    className="input-mono flex-1 text-xs"
                    placeholder="Output name"
                  />
                  <input
                    type="text"
                    value={eq.unit}
                    onChange={(e) =>
                      updateEquation(eq.id, { unit: e.target.value })
                    }
                    className="unit-input text-xs"
                    placeholder="unit"
                  />
                  <button
                    onClick={() => removeEquation(eq.id)}
                    className="btn-icon w-6 h-6"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
                <div>
                  <textarea
                    value={eq.expression}
                    onChange={(e) =>
                      updateEquation(eq.id, { expression: e.target.value })
                    }
                    rows={2}
                    className={`equation-textarea text-xs w-full ${validation.valid ? "" : "invalid"}`}
                    placeholder="expression…"
                    style={{ borderRadius: "var(--r-md)" }}
                  />
                  {!validation.valid && (
                    <p
                      className="text-[10px] mt-1"
                      style={{ color: "var(--red)" }}
                    >
                      {validation.error}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={eq.color}
                    onChange={(e) =>
                      updateEquation(eq.id, { color: e.target.value })
                    }
                    className="w-5 h-5 rounded border cursor-pointer"
                    style={{
                      borderColor: "var(--border)",
                      background: "transparent",
                    }}
                  />
                  <span
                    className="text-[10px]"
                    style={{ color: "var(--text-dim)" }}
                  >
                    color
                  </span>
                </div>
              </motion.div>
            );
          })}

          <AnimatePresence>
            {showAddEq ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="surface-subtle p-3 space-y-2"
              >
                <input
                  value={addEqName}
                  onChange={(e) => setAddEqName(e.target.value)}
                  placeholder="Output name (e.g. Force)"
                  className="input-mono w-full text-xs"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (addEqName.trim()) {
                        addEquation(addEqName.trim());
                        setAddEqName("");
                        setShowAddEq(false);
                      }
                    }}
                    className="btn-primary text-xs px-3 py-1.5 flex-1"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAddEq(false)}
                    className="btn-secondary text-xs px-3 py-1.5"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.button
                key="add-btn"
                onClick={() => setShowAddEq(true)}
                className="w-full flex items-center justify-center gap-1.5 py-2 text-xs rounded-xl border border-dashed transition-all"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--text-dim)",
                }}
                whileHover={{
                  borderColor: "var(--border-cyan)",
                  color: "var(--cyan)",
                }}
              >
                <Plus size={12} />
                Add equation
              </motion.button>
            )}
          </AnimatePresence>

          {/* Chart settings */}
          <div className="section-header mt-2">Chart</div>
          <div className="surface-subtle p-3 space-y-2">
            <div className="flex items-center gap-2">
              <label
                className="text-[10px] uppercase w-12 shrink-0"
                style={{ color: "var(--text-dim)" }}
              >
                Type
              </label>
              <select
                value={model.chartConfig.type}
                onChange={(e) => {
                  const m = {
                    ...model,
                    chartConfig: {
                      ...model.chartConfig,
                      type: e.target.value as ChartType,
                    },
                  };
                  useSimStore.getState().setModel(m);
                }}
                className="input text-xs py-1 px-2 flex-1"
              >
                {(["line", "area", "bar", "scatter"] as ChartType[]).map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label
                className="text-[10px] uppercase w-12 shrink-0"
                style={{ color: "var(--text-dim)" }}
              >
                Points
              </label>
              <input
                type="number"
                defaultValue={model.chartConfig.xAxis.points ?? 100}
                min={10}
                max={1000}
                onBlur={(e) => {
                  const v = parseInt(e.target.value);
                  if (v >= 10 && v <= 1000)
                    useSimStore.getState().setChartPoints(v);
                }}
                className="input-mono flex-1 text-xs"
              />
            </div>
          </div>

          {/* Save to history */}
          <button
            onClick={() =>
              saveToHistory(model.name + " " + new Date().toLocaleTimeString())
            }
            className="btn-secondary w-full text-xs flex items-center justify-center gap-1.5 py-2"
          >
            <History size={12} />
            Save snapshot
          </button>
        </div>
      </div>

      {/* Right: chart + metrics */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Metrics strip */}
        {result && result.metrics.length > 0 && (
          <div
            className="shrink-0 px-4 py-3 border-b overflow-x-auto scrollbar-dark"
            style={{ borderColor: "var(--border)" }}
          >
            <motion.div
              className="flex gap-3 stagger"
              style={{ minWidth: "max-content" }}
            >
              {result.metrics.map((m, i) => (
                <div key={m.id} className="w-44 shrink-0">
                  <MetricCard metric={m} index={i} />
                </div>
              ))}
            </motion.div>
          </div>
        )}

        {/* Chart */}
        <div className="flex-1 min-h-0 p-4">
          <div className="graph-container w-full h-full rounded-2xl">
            <SimulationChart model={model} result={result} />
          </div>
        </div>
      </div>
    </div>
  );
}
