import { create } from 'zustand';
import { notes, type Note } from '../core/storage/progress';

interface Notes { map: Record<string, Note>; failed: boolean; load(): Promise<void>; save(n: Note): Promise<void> }
export const useNotes = create<Notes>()((set) => ({
  map: {}, failed: false,
  load: () => notes.all().then((l) => set({ map: Object.fromEntries(l.map((n) => [n.lemma, n])), failed: false })).catch(() => set({ failed: true })),
  save: (n) => notes.put([n]).then(() => set((s) => ({ map: { ...s.map, [n.lemma]: n }, failed: false }))).catch(() => set({ failed: true })),
}));
