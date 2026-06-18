import { create } from "zustand";
import { persist } from "zustand/middleware";

interface StrategistStore {
  email: string;
  password: string;
  setCredentials: (email: string, password: string) => void;
  clearCredentials: () => void;
}

export const useStrategistStore = create<StrategistStore>()(
  persist(
    (set) => ({
      email: "",
      password: "",
      setCredentials: (email, password) => set({ email, password }),
      clearCredentials: () => set({ email: "", password: "" }),
    }),
    {
      name: "strategist-credentials", // localStorage key
    }
  )
);
