import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Loader2,
  Lightbulb,
  TrendingUp,
  Sliders,
  Globe,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { useEquationStore } from "../../features/equations/equationStore";
import { useUIStore } from "../../features/visualization/uiStore";
import {
  explainEquation,
  type AIExplanation,
} from "../../features/ai/aiService";

const SECTIONS: {
  key: keyof AIExplanation;
  icon: React.ReactNode;
  title: string;
  cls: string;
}[] = [
  {
    key: "intuition",
    icon: <Lightbulb size={13} />,
    title: "Intuition",
    cls: "ai-section-cyan",
  },
  {
    key: "behavior",
    icon: <TrendingUp size={13} />,
    title: "Graph Behavior",
    cls: "ai-section-emerald",
  },
  {
    key: "variables",
    icon: <Sliders size={13} />,
    title: "Variable Impact",
    cls: "ai-section-amber",
  },
  {
    key: "realWorld",
    icon: <Globe size={13} />,
    title: "Real World",
    cls: "ai-section-violet",
  },
];

export function AITab() {
  const { activeRaw, activeExpression, activeVariables, activeIsValid } =
    useEquationStore();
  const { aiLoading, setAiLoading } = useUIStore();
  const [result, setResult] = useState<AIExplanation | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const [lastExplained, setLastExplained] = useState("");
  const [error, setError] = useState<string | null>(null);
  const isDirty = lastExplained !== activeRaw;

  const run = async () => {
    if (!activeIsValid || !activeExpression) return;
    setAiLoading(true);
    setHasRun(true);
    setError(null);
    try {
      const data = await explainEquation(
        activeRaw,
        activeVariables.map((v) => v.name),
        activeExpression,
      );
      setResult(data);
      setLastExplained(activeRaw);
    } catch {
      setError("Could not reach AI service. Check VITE_API_BASE_URL.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col h-full overflow-y-auto scrollbar-dark px-5 py-5 space-y-4"
      style={{ background: "var(--bg-app)" }}
    >
      {/* Equation display */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="panel p-4 relative overflow-hidden"
      >
        <div
          className="absolute top-0 right-0 w-32 h-32 pointer-events-none rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(34,211,238,0.06), transparent 70%)",
          }}
        />
        <p
          className="text-[10px] font-bold uppercase tracking-wider mb-2"
          style={{ color: "var(--text-muted)" }}
        >
          Current Equation
        </p>
        <div
          className="font-mono text-sm break-all leading-7 px-4 py-3 rounded-xl"
          style={{
            background: "var(--bg-app)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        >
          {activeRaw || (
            <span style={{ color: "var(--text-dim)", fontStyle: "italic" }}>
              No equation entered
            </span>
          )}
        </div>
        {activeVariables.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {activeVariables.map((v) => (
              <span
                key={v.name}
                className="font-mono text-[11px] px-2.5 py-1 rounded-lg border"
                style={{
                  background: "var(--bg-surface)",
                  borderColor: "var(--border)",
                  color: "var(--text-secondary)",
                }}
              >
                {v.name} = {v.value}
              </span>
            ))}
          </div>
        )}
      </motion.div>

      {/* Explain button */}
      <motion.button
        onClick={run}
        disabled={!activeIsValid || aiLoading}
        whileHover={!aiLoading && activeIsValid ? { y: -1 } : {}}
        whileTap={!aiLoading && activeIsValid ? { scale: 0.98 } : {}}
        className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl font-semibold text-sm btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {aiLoading ? (
          <>
            <Loader2 size={16} className="anim-spin" />
            Analyzing equation…
          </>
        ) : (
          <>
            <Sparkles size={16} />
            {hasRun && isDirty
              ? "Re-explain Equation"
              : hasRun
                ? "Explanation Ready ✓"
                : "AI Explain This Equation"}
          </>
        )}
      </motion.button>

      {/* Stale warning */}
      <AnimatePresence>
        {isDirty && hasRun && !aiLoading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-[11px] text-center px-4 py-2.5 rounded-xl border"
            style={{
              color: "var(--amber)",
              background: "var(--amber-dim)",
              borderColor: "rgba(251,191,36,0.2)",
            }}
          >
            Equation changed — click above to regenerate.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-xs px-4 py-3 rounded-xl border"
            style={{
              color: "var(--red)",
              background: "var(--red-dim)",
              borderColor: "rgba(248,113,113,0.2)",
            }}
          >
            <AlertCircle size={13} className="shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <AnimatePresence>
        {result && !aiLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {SECTIONS.map((s, i) => {
              const content = result[s.key];
              if (!content) return null;
              return (
                <motion.div
                  key={s.key}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className={`ai-section ${s.cls}`}
                >
                  <div className="ai-section-title">
                    {s.icon}
                    {s.title}
                  </div>
                  <p>{content}</p>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!hasRun && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: 0.2 } }}
          className="flex-1 flex flex-col items-center justify-center py-16 text-center space-y-4"
        >
          <div
            className="relative w-18 h-18 rounded-3xl flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, rgba(34,211,238,0.12), rgba(129,140,248,0.12))",
              border: "1px solid rgba(34,211,238,0.15)",
            }}
          >
            <div
              className="absolute inset-0 blur-2xl rounded-full"
              style={{ background: "rgba(34,211,238,0.08)" }}
            />
            <Sparkles
              size={28}
              style={{ color: "var(--cyan)", position: "relative" }}
            />
          </div>
          <div>
            <p
              className="text-base font-semibold mb-1.5"
              style={{ color: "var(--text-primary)" }}
            >
              AI Intuition Panel
            </p>
            <p
              className="text-sm leading-7 max-w-sm"
              style={{ color: "var(--text-dim)" }}
            >
              Plain-language explanation of your equation — intuition, graph
              behavior, variable effects, real-world context.
            </p>
          </div>
        </motion.div>
      )}

      <p
        className="text-[10px] text-center pb-2"
        style={{ color: "var(--text-dim)" }}
      >
        AI explanations are for intuition — not formal proofs or derivations.
      </p>
    </div>
  );
}
