import { Component, type ReactNode } from 'react';

/** Si algo falla, nunca deja la pantalla vacía sin salida. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="grid min-h-dvh content-center gap-4 p-6 text-center">
        <p>Algo falló. Tus datos guardados siguen ahí.</p>
        <button className="retro min-h-14 bg-slate-900" onClick={() => location.reload()}>Volver a abrir</button>
      </main>
    );
  }
}
