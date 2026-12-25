import { create } from 'zustand';

export const tabs = ['Aprender', 'Buscar', 'Biblioteca', 'Crear', 'Ajustes'] as const;
export type Tab = (typeof tabs)[number];
interface Ui {
  tab: Tab; detail: string | null; overlay: (() => void) | null;
  go(tab: Tab): void; open(detail: string): void;
  /** Devuelve false si ya no hay nada que cerrar. */
  back(): boolean;
}
export const useUi = create<Ui>()((set, get) => ({
  tab: 'Aprender', detail: null, overlay: null,
  go: (tab) => set({ tab, detail: null }),
  open: (detail) => set({ detail }),
  back: () => {
    const { tab, detail, overlay } = get();
    if (overlay) overlay();
    else if (detail) set({ detail: null });
    else if (tab !== 'Aprender') set({ tab: 'Aprender' });
    else return false;
    return true;
  },
}));
