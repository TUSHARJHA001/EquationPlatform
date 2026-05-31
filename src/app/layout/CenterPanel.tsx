import React from "react";
import { motion } from "motion/react";
import {
  Activity,
  FlaskConical,
  GitCompare,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { SimulateTab } from "../tabs/SimulateTab";
import { WorkflowTab } from "../tabs/WorkflowTab";
import { CompareTab } from "../tabs/CompareTab";
import { AITab } from "../tabs/AITab";
import { LibraryTab } from "../tabs/LibraryTab";
import { useUIStore } from "../../features/visualization/uiStore";
import type { CenterTab } from "../../types";
import { useEquationStore } from "../../features/equations/equationStore";
import { useSimStore } from "../../features/simulation/models/simulationStore";

const TABS: { id: CenterTab; label: string; icon: React.ReactNode }[] = [
  { id: "simulate", label: "Simulate", icon: <Activity size={13} /> },
  { id: "workflow", label: "Workflow", icon: <FlaskConical size={13} /> },
  { id: "compare", label: "Compare", icon: <GitCompare size={13} /> },
  { id: "ai", label: "AI", icon: <Sparkles size={13} /> },
  { id: "library", label: "Library", icon: <BookOpen size={13} /> },
];

export function CenterPanel() {
  const { activeTab, setTab } = useUIStore();
  const { saved } = useEquationStore();
  const { history } = useSimStore();

  return (
    <main
      className="flex-1 min-w-0 h-screen flex flex-col overflow-hidden"
      style={{ background: "var(--bg-app)" }}
    >
      {/* Tab bar */}
      <div
        className="flex items-end gap-0.5 px-4 pt-4 pb-0 border-b shrink-0"
        style={{ borderColor: "var(--border)", background: "var(--bg-panel)" }}
      >
        {TABS.map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => setTab(tab.id)}
            className={`nav-tab ${activeTab === tab.id ? "active" : ""}`}
            whileHover={activeTab !== tab.id ? { y: -1 } : {}}
            whileTap={{ scale: 0.97 }}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>

            {/* Badges */}
            {tab.id === "library" && saved.length > 0 && (
              <span
                className="ml-1 flex items-center justify-center min-w-4 h-4 px-1 rounded-full text-[9px] font-bold"
                style={{
                  background: "var(--cyan-dim)",
                  color: "var(--cyan)",
                  border: "1px solid rgba(34,211,238,0.2)",
                }}
              >
                {saved.length}
              </span>
            )}
            {tab.id === "workflow" && history.length > 0 && (
              <span
                className="ml-1 flex items-center justify-center min-w-4 h-4 px-1 rounded-full text-[9px] font-bold"
                style={{
                  background: "var(--violet-dim)",
                  color: "var(--violet)",
                  border: "1px solid rgba(129,140,248,0.2)",
                }}
              >
                {history.length}
              </span>
            )}
          </motion.button>
        ))}
      </div>

      {/* Tab content */}
      <div
        className="flex-1 min-h-0 overflow-hidden"
        style={{ background: "var(--bg-app)" }}
      >
        {activeTab === "simulate" && <SimulateTab />}
        {activeTab === "workflow" && <WorkflowTab />}
        {activeTab === "compare" && <CompareTab />}
        {activeTab === "ai" && (
          <div className="h-full overflow-y-auto scrollbar-dark">
            <AITab />
          </div>
        )}
        {activeTab === "library" && <LibraryTab />}
      </div>
    </main>
  );
}
