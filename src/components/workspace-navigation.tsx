import { createContext, useContext, useState, type ReactNode } from "react";

type WorkspaceNavigation = {
  target: HTMLDivElement | null;
  setTarget: (target: HTMLDivElement | null) => void;
};

const WorkspaceNavigationContext = createContext<WorkspaceNavigation | null>(null);

export function WorkspaceNavigationProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  return <WorkspaceNavigationContext.Provider value={{ target, setTarget }}>{children}</WorkspaceNavigationContext.Provider>;
}

export function useWorkspaceNavigation() {
  return useContext(WorkspaceNavigationContext);
}