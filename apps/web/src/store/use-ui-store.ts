import { create } from "zustand";

type ViewMode = "executive" | "analytics" | "life";
type ThemeMode = "dark" | "light";

type UiState = {
  viewMode: ViewMode;
  theme: ThemeMode;
  crisisMode: boolean;
  setViewMode: (viewMode: ViewMode) => void;
  toggleTheme: () => void;
  toggleCrisisMode: () => void;
};

export const useUiStore = create<UiState>((set) => ({
  viewMode: "executive",
  theme: "light",
  crisisMode: false,
  setViewMode: (viewMode) => set({ viewMode }),
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === "dark" ? "light" : "dark",
    })),
  toggleCrisisMode: () =>
    set((state) => ({
      crisisMode: !state.crisisMode,
    })),
}));
