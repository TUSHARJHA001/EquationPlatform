import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, History, Play, Trash2 } from "lucide-react";
import { useSimStore } from "../../features/simulation/models/simulationStore";
import { useUIStore } from "../../features/visualization/uiStore";

export function HistoryPanel() {
  const { history, loadFromHistory, removeHistory } = useSimStore();
  const { historyOpen, setHistoryOpen } = useUIStore();

  return (
    <AnimatePresence>
      {historyOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            style={{
              background: "rgba(0,0,0,0.4)",
              backdropFilter: "blur(4px)",
            }}
            onClick={() => setHistoryOpen(false)}
          />
          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-80 flex flex-col shadow-2xl"
            style={{
              background: "var(--bg-panel)",
              borderLeft: "1px solid var(--border)",
            }}
          >
            <div
              className="flex items-center justify-between px-5 py-4 border-b shrink-0"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="flex items-center gap-2">
                <History size={15} style={{ color: "var(--cyan)" }} />
                <h3
                  className="text-sm font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Simulation History
                </h3>
              </div>
              <button
                onClick={() => setHistoryOpen(false)}
                className="btn-icon"
              >
                <X size={14} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-dark px-4 py-4 space-y-2">
              {history.length === 0 ? (
                <div className="text-center py-16">
                  <History
                    size={24}
                    className="mx-auto mb-3"
                    style={{ color: "var(--text-dim)" }}
                  />
                  <p className="text-sm" style={{ color: "var(--text-dim)" }}>
                    No history yet.
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: "var(--text-dim)" }}
                  >
                    Save snapshots from the Workflow tab.
                  </p>
                </div>
              ) : (
                history.map((entry) => (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="surface-card group flex items-start gap-3 p-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-medium truncate"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {entry.name}
                      </p>
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: "var(--text-dim)" }}
                      >
                        {new Date(entry.timestamp).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      <p
                        className="text-[10px] mt-1 font-mono truncate"
                        style={{ color: "var(--text-dim)" }}
                      >
                        {entry.model.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        onClick={() => {
                          loadFromHistory(entry.id);
                          setHistoryOpen(false);
                        }}
                        className="btn-icon w-7 h-7"
                        title="Load"
                      >
                        <Play size={11} />
                      </button>
                      <button
                        onClick={() => removeHistory(entry.id)}
                        className="btn-icon w-7 h-7"
                        title="Delete"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
