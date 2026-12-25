import React from 'react';

/** Shown instead of a blank page if the app breaks. */
class ErrorScreen extends React.Component<{ children: React.ReactNode }, { broken: boolean }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="error-screen">
        <h1>Something went wrong</h1>
        <p>Your timers, recipes and progress are still saved.</p>
        <button type="button" className="timer-btn solid" onClick={() => location.reload()}>
          Reload
        </button>
      </main>
    );
  }
}

export default ErrorScreen;
