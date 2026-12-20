import { create } from "zustand";
import {
  persist,
  createJSONStorage,
  type StateStorage,
} from "zustand/middleware";
export const names = {
  off: "Off",
  en: "English",
  ms: "Malay",
  zh: "简体中文",
  ta: "தமிழ்",
};
export type Lang = keyof typeof names;
export const layouts = ["Stacked", "Top & bottom", "Hierarchical"] as const;
export const colors = ["#FFFFFF", "#FFE295", "#91ECFF"];
export type Pref = {
  primary: Lang;
  secondary: Lang;
  layout: (typeof layouts)[number];
  size: number;
  color: string;
  opacity: number;
};
export const defaults: Pref = {
  primary: "en",
  secondary: "ms",
  layout: "Stacked",
  size: 16,
  color: colors[0],
  opacity: 0.65,
};
type State = { prefs: Pref; update: (patch: Partial<Pref>) => void };
export function makeStore(storage: StateStorage, onFailure = () => {}) {
  return create<State>()(
    persist(
      (set) => ({
        prefs: defaults,
        update: (patch) =>
          set((state) => {
            const prefs = { ...state.prefs, ...patch };
            return prefs.primary !== "off" && prefs.primary === prefs.secondary
              ? state
              : { prefs };
          }),
      }),
      {
        name: "duet-v1",
        storage: createJSONStorage(() => storage),
        onRehydrateStorage: () => (_, error) => {
          if (error) onFailure();
        },
      },
    ),
  );
}
