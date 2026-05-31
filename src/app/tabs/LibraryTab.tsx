import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  Search,
  ChevronRight,
  ChevronDown,
  Play,
  Trash2,
  Tag,
  Clock,
  Zap,
} from "lucide-react";
import { useEquationStore } from "../../features/equations/equationStore";
import { useUIStore } from "../../features/visualization/uiStore";
import type { SavedEquation } from "../../types";

const LIBRARY: {
  label: string;
  icon: string;
  equations: { raw: string; desc: string }[];
}[] = [
  {
    label: "Trigonometry",
    icon: "◎",
    equations: [
      { raw: "y = sin(x)", desc: "Sine wave" },
      { raw: "y = cos(x)", desc: "Cosine wave" },
      { raw: "y = tan(x)", desc: "Tangent" },
      { raw: "y = a * sin(b * x)", desc: "Parameterized sine" },
      { raw: "y = sin(x) + sin(3*x)/3", desc: "Fourier square approx" },
      { raw: "y = sin(x) * cos(x)", desc: "Product identity" },
      { raw: "r = sin(3*theta)", desc: "Rose curve (polar)" },
      { raw: "r = 1 + cos(theta)", desc: "Cardioid (polar)" },
    ],
  },
  {
    label: "Polynomials",
    icon: "📈",
    equations: [
      { raw: "y = x^2", desc: "Parabola" },
      { raw: "y = x^3 - x", desc: "Cubic" },
      { raw: "y = a*x^2 + b*x + c", desc: "General quadratic" },
      { raw: "y = (x-2)*(x+2)*(x-1)", desc: "Three roots" },
      { raw: "y = x^4 - 4*x^2 + 3", desc: "Biquadratic" },
    ],
  },
  {
    label: "Exponentials",
    icon: "🚀",
    equations: [
      { raw: "y = exp(x)", desc: "Natural exponential" },
      { raw: "y = exp(-x^2)", desc: "Gaussian bell curve" },
      { raw: "y = a * exp(-b * x)", desc: "Exponential decay" },
      { raw: "y = 1 - exp(-x)", desc: "Saturation curve" },
      { raw: "y = x * exp(-x)", desc: "Gamma-like shape" },
    ],
  },
  {
    label: "Logarithms",
    icon: "📊",
    equations: [
      { raw: "y = log(x)", desc: "Natural log" },
      { raw: "y = log10(x)", desc: "Log base 10" },
      { raw: "y = log(x + 1)", desc: "Shifted log" },
      { raw: "y = x * log(x)", desc: "x·ln(x)" },
    ],
  },
  {
    label: "Physics",
    icon: "⚡",
    equations: [
      { raw: "y = a * sin(b * x) * exp(-c * x)", desc: "Damped oscillation" },
      { raw: "y = sin(x) / x", desc: "Sinc function" },
      { raw: "y = 1 / (1 + exp(-x))", desc: "Sigmoid / logistic" },
      { raw: "y = abs(sin(x))", desc: "Rectified sine" },
      { raw: "y = a * sin(b*x + c)", desc: "Phase-shifted wave" },
    ],
  },
  {
    label: "Statistics",
    icon: "🔔",
    equations: [
      { raw: "y = exp(-x^2 / 2) / sqrt(2 * pi)", desc: "Normal distribution" },
      { raw: "y = 1 / (1 + exp(-x))", desc: "Logistic function" },
      { raw: "y = abs(x)", desc: "Absolute value" },
    ],
  },
  {
    label: "3D / Advanced",
    icon: "🌐",
    equations: [
      { raw: "z = sin(sqrt(x^2 + y^2))", desc: "3D ripple surface" },
      { raw: "z = exp(-(x^2+y^2)/4)", desc: "3D Gaussian" },
      { raw: "r = theta", desc: "Archimedean spiral" },
    ],
  },
];

function CategoryRow({
  cat,
  onLoad,
}: {
  cat: (typeof LIBRARY)[0];
  onLoad: (raw: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="surface-card overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left transition-all"
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.background =
            "rgba(34,211,238,0.03)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.background = "transparent";
        }}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-sm">{cat.icon}</span>
          <span
            className="text-sm font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            {cat.label}
          </span>
          <span className="text-[10px]" style={{ color: "var(--text-dim)" }}>
            {cat.equations.length}
          </span>
        </div>
        <motion.div
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: 0.18 }}
        >
          <ChevronRight size={13} style={{ color: "var(--text-dim)" }} />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="border-t" style={{ borderColor: "var(--border)" }}>
              {cat.equations.map((eq) => (
                <div
                  key={eq.raw}
                  className="group flex items-start justify-between gap-2 px-4 py-2.5 border-b last:border-0 transition-all"
                  style={{ borderColor: "var(--border)" }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background =
                      "rgba(34,211,238,0.03)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background =
                      "transparent";
                  }}
                >
                  <div className="min-w-0">
                    <p
                      className="text-xs font-mono truncate"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {eq.raw}
                    </p>
                    <p
                      className="text-[10px] mt-0.5"
                      style={{ color: "var(--text-dim)" }}
                    >
                      {eq.desc}
                    </p>
                  </div>
                  <motion.button
                    onClick={() => onLoad(eq.raw)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 btn-primary text-[10px] px-2.5 py-1 rounded-lg"
                  >
                    Load
                  </motion.button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SavedCard({
  eq,
  onLoad,
  onDelete,
}: {
  eq: SavedEquation;
  onLoad: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="surface-card relative overflow-hidden group"
    >
      <div className="accent-bar" style={{ background: eq.color }} />
      <div className="px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p
              className="text-sm font-semibold truncate"
              style={{ color: "var(--text-primary)" }}
            >
              {eq.name}
            </p>
            <p
              className="font-mono text-xs truncate mt-0.5"
              style={{ color: "var(--text-dim)" }}
            >
              {eq.raw}
            </p>
          </div>
          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <motion.button
              onClick={onLoad}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary text-xs px-2.5 py-1.5 flex items-center gap-1 rounded-lg"
            >
              <Play size={10} />
            </motion.button>
            <button
              onClick={onDelete}
              className="btn-ghost text-xs px-2 py-1.5 rounded-lg"
            >
              <Trash2 size={11} />
            </button>
          </div>
        </div>
        {eq.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {eq.tags.map((t) => (
              <span key={t} className="tag text-[9px]">
                <Tag size={8} />
                {t}
              </span>
            ))}
          </div>
        )}
        <div
          className="flex items-center gap-3 mt-2 text-[10px]"
          style={{ color: "var(--text-dim)" }}
        >
          {eq.usedCount > 0 && (
            <span className="flex items-center gap-1">
              <Zap size={9} style={{ color: "var(--amber)" }} />
              {eq.usedCount}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock size={9} />
            {new Date(eq.createdAt).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export function LibraryTab() {
  const { saved, loadSaved, deleteSaved, incrementUsed, setRawInput } =
    useEquationStore();
  const { setTab } = useUIStore();
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"examples" | "saved">("examples");

  const filtered = useMemo(() => {
    if (!search) return saved;
    const q = search.toLowerCase();
    return saved.filter(
      (eq) =>
        eq.name.toLowerCase().includes(q) ||
        eq.raw.toLowerCase().includes(q) ||
        eq.tags.some((t) => t.includes(q)),
    );
  }, [saved, search]);

  const loadExample = (raw: string) => {
    setRawInput(raw);
    setTab("simulate");
  };
  const loadSavedEq = (eq: SavedEquation) => {
    loadSaved(eq.id);
    incrementUsed(eq.id);
    setTab("simulate");
  };

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{ background: "var(--bg-app)" }}
    >
      {/* Header */}
      <div
        className="shrink-0 px-5 pt-4 pb-0 border-b"
        style={{ borderColor: "var(--border)", background: "var(--bg-panel)" }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: "var(--cyan-dim)",
              border: "1px solid rgba(34,211,238,0.2)",
            }}
          >
            <BookOpen size={14} style={{ color: "var(--cyan)" }} />
          </div>
          <div>
            <p
              className="text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Equation Library
            </p>
            <p className="text-[10px]" style={{ color: "var(--text-dim)" }}>
              Examples · Saved equations
            </p>
          </div>
        </div>
        <div className="flex items-end gap-0">
          {(["examples", "saved"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setView(t)}
              className={`nav-tab ${view === t ? "active" : ""}`}
            >
              {t === "examples" ? "Examples" : `Saved (${saved.length})`}
            </button>
          ))}
        </div>
      </div>

      {view === "saved" && (
        <div
          className="shrink-0 px-5 py-3 border-b"
          style={{ borderColor: "var(--border)", background: "var(--bg-app)" }}
        >
          <div className="relative">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-dim)" }}
            />
            <input
              type="text"
              placeholder="Search…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input w-full pl-9 py-2 text-sm"
            />
          </div>
        </div>
      )}

      <div
        className="flex-1 overflow-y-auto scrollbar-dark px-5 py-4 space-y-3"
        style={{ background: "var(--bg-app)" }}
      >
        {view === "examples" ? (
          LIBRARY.map((cat) => (
            <CategoryRow key={cat.label} cat={cat} onLoad={loadExample} />
          ))
        ) : saved.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{
                background: "var(--cyan-dim)",
                border: "1px solid rgba(34,211,238,0.2)",
              }}
            >
              <BookOpen size={24} style={{ color: "var(--cyan)" }} />
            </div>
            <p
              className="text-sm font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              No saved equations yet
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--text-dim)" }}>
              Use the Save button to build your library.
            </p>
          </motion.div>
        ) : filtered.length === 0 ? (
          <p
            className="text-center py-16 text-sm"
            style={{ color: "var(--text-dim)" }}
          >
            No equations match your search.
          </p>
        ) : (
          <AnimatePresence>
            {filtered.map((eq) => (
              <SavedCard
                key={eq.id}
                eq={eq}
                onLoad={() => loadSavedEq(eq)}
                onDelete={() => deleteSaved(eq.id)}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
