import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Save,
  RotateCcw,
  Copy,
  X,
  Tag,
  Plus,
  TrendingUp,
  Download,
} from "lucide-react";
import { EquationEditor } from "../../features/equations/EquationEditor";
import { VariableSliders } from "../../features/variables/VariableSliders";
import { useEquationStore } from "../../features/equations/equationStore";
import { useUIStore } from "../../features/visualization/uiStore";

function SaveDialog({ onClose }: { onClose: () => void }) {
  const { saveActive, activeRaw } = useEquationStore();
  const [name, setName] = useState(activeRaw.slice(0, 40));
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-sm panel p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3
            className="text-sm font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Save Equation
          </h3>
          <button onClick={onClose} className="btn-icon">
            <X size={14} />
          </button>
        </div>

        <div className="space-y-1">
          <label
            className="text-[10px] uppercase font-semibold tracking-wider"
            style={{ color: "var(--text-dim)" }}
          >
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input w-full"
            placeholder="My equation…"
            autoFocus
          />
        </div>

        <div className="space-y-1.5">
          <label
            className="text-[10px] uppercase font-semibold tracking-wider"
            style={{ color: "var(--text-dim)" }}
          >
            Tags
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
              }}
              className="input flex-1 text-xs font-mono"
              placeholder="trig, physics…"
            />
            <button onClick={addTag} className="btn-secondary px-2.5 py-2">
              <Plus size={13} />
            </button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {tags.map((t) => (
                <span key={t} className="tag flex items-center gap-1">
                  <Tag size={8} />
                  {t}
                  <button
                    onClick={() => setTags(tags.filter((x) => x !== t))}
                    className="opacity-70 hover:opacity-100"
                  >
                    <X size={8} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-1">
          <button
            onClick={onClose}
            className="btn-secondary flex-1 py-2 text-sm"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (name.trim()) {
                saveActive(name.trim(), tags);
                onClose();
              }
            }}
            disabled={!name.trim()}
            className="btn-primary flex-1 py-2 text-sm"
          >
            Save
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function LeftPanel() {
  const { activeIsValid, activeVariables, resetVariables } = useEquationStore();
  const { saveDialogOpen, setSaveDialog, setExportDialog } = useUIStore();
  const { duplicateActive } = useEquationStore();

  return (
    <>
      <aside
        className="w-[288px] shrink-0 h-screen flex flex-col border-r overflow-hidden"
        style={{ background: "var(--bg-panel)", borderColor: "var(--border)" }}
      >
        {/* Brand */}
        <div
          className="px-5 pt-5 pb-4 border-b shrink-0"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 2 }}
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: "linear-gradient(135deg, #0891b2, #22d3ee)",
                boxShadow: "0 4px 16px rgba(34,211,238,0.3)",
              }}
            >
              <TrendingUp size={17} color="#020d14" strokeWidth={2.5} />
            </motion.div>
            <div>
              <h1
                className="text-sm font-bold leading-tight"
                style={{
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-display)",
                }}
              >
                Equation Playground
              </h1>
              <p
                className="text-[10px] mt-0.5"
                style={{ color: "var(--text-dim)" }}
              >
                v3 · Type · Explore · Simulate
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto scrollbar-dark px-5 py-5 space-y-5">
          <EquationEditor />

          <AnimatePresence>
            {activeVariables.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="divider" />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="section-header">Variables</span>
                    <button
                      onClick={resetVariables}
                      className="btn-ghost flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg"
                    >
                      <RotateCcw size={10} />
                      Reset
                    </button>
                  </div>
                  <VariableSliders />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom actions */}
        <div
          className="px-5 py-4 border-t space-y-2 shrink-0"
          style={{ borderColor: "var(--border)" }}
        >
          <motion.button
            onClick={() => setSaveDialog(true)}
            disabled={!activeIsValid}
            whileHover={activeIsValid ? { y: -1 } : {}}
            whileTap={activeIsValid ? { scale: 0.98 } : {}}
            className="w-full flex items-center justify-center gap-2 py-2.5 btn-primary"
          >
            <Save size={14} />
            Save Equation
          </motion.button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={duplicateActive}
              disabled={!activeIsValid}
              className="flex items-center justify-center gap-1.5 py-2 text-xs btn-secondary disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Copy size={12} />
              Duplicate
            </button>
            <button
              onClick={() => setExportDialog(true)}
              className="flex items-center justify-center gap-1.5 py-2 text-xs btn-secondary"
            >
              <Download size={12} />
              Export
            </button>
          </div>
        </div>
      </aside>

      <AnimatePresence>
        {saveDialogOpen && <SaveDialog onClose={() => setSaveDialog(false)} />}
      </AnimatePresence>
    </>
  );
}
