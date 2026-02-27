import { create } from "zustand";
import { persist } from "zustand/middleware";

export type InferenceMode = "cloud" | "offline" | "hybrid";
export type OfflineTier = "light" | "balanced" | "quality";

interface SettingsState {
  mode: InferenceMode;
  offlineTier: OfflineTier;
  geminiApiKey: string;
  isVoiceEnabled: boolean;
  setMode: (mode: InferenceMode) => void;
  setOfflineTier: (tier: OfflineTier) => void;
  setGeminiApiKey: (key: string) => void;
  toggleVoice: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      mode: "cloud",
      offlineTier: "light",
      geminiApiKey: "",
      isVoiceEnabled: false,
      setMode: (mode) => set({ mode }),
      setOfflineTier: (tier) => set({ offlineTier: tier }),
      setGeminiApiKey: (key) => set({ geminiApiKey: key }),
      toggleVoice: () => set((state) => ({ isVoiceEnabled: !state.isVoiceEnabled })),
    }),
    {
      name: "nexus-settings",
    }
  )
);
