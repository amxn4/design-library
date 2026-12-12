// A boundary around one part of a screen (a card opened over the board, a panel): when its render throws, that part shows the host's
// fallback with the error, and the rest of the page stays. Without one, React unmounts the whole tree and the person sees a black
// page with no words (Felix 28 Oct on the Studio board: "Sometimes when I click a card I get a black screen").
import { Component, type ErrorInfo, type ReactNode } from 'react';

export interface ErrorBoundaryProps {
  /** What to show instead: the error and a reset that tries the children again. */
  fallback: (error: Error, reset: () => void) => ReactNode;
  /** Told once per catch (log it, report it). */
  onError?: (error: Error, info: ErrorInfo) => void;
  /** When this changes, a caught error is forgotten and the children render again (the next card's id). */
  resetKey?: unknown;
  children: ReactNode;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, { error: Error | null }> {
  override state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  override componentDidCatch(error: Error, info: ErrorInfo) { this.props.onError?.(error, info); }
  override componentDidUpdate(prev: ErrorBoundaryProps) { if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null }); }
  override render() {
    return this.state.error ? this.props.fallback(this.state.error, () => this.setState({ error: null })) : this.props.children;
  }
}
