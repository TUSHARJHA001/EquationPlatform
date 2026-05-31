import React, { useEffect } from "react";
import { MainLayout } from "./app/layout/MainLayout";
import { useEquationStore } from "./features/equations/equationStore";
import { useSimStore } from "./features/simulation/models/simulationStore";

export default function App() {
  const { activeRaw, setRawInput } = useEquationStore();
  const { runSim } = useSimStore();

  useEffect(() => {
    // Rehydrate equation editor on mount
    if (activeRaw) setRawInput(activeRaw);
    // Kick off initial simulation
    runSim();
  }, []);

  return <MainLayout />;
}
