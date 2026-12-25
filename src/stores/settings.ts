import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Accent } from '../core/tts/speak';

interface Settings { palette: string; voice: number; speed: number; retention: number; maxDays: number; onboarded: boolean; update(v: Partial<Settings>): void; accent: Accent; goal: number; setAccent(a: Accent): void; setGoal(g: number): void }
export const useSettings = create<Settings>()(persist((set) => ({
  palette: 'coral', accent: 'en-US', goal: 10, voice: -1, speed: 1, retention: 0.9, maxDays: 365, onboarded: false,
  update: (v) => set(v),
  setAccent: (accent) => set({ accent }),
  setGoal: (goal) => set({ goal }),
}), { name: 'settings' }));
