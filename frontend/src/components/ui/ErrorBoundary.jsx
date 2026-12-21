import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#06070B] text-zinc-200 gap-4 p-8 text-center">
          <div className="font-mono text-xs tracking-[0.3em] text-[var(--brand)] uppercase">System Alert</div>
          <p className="text-lg font-display font-bold">Terjadi kesalahan pada bagian ini.</p>
          <button
            data-testid="error-reload-button"
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 rounded-full bg-[var(--brand)] text-black font-semibold text-sm"
          >
            Muat Ulang
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
