import React from 'react'
export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false } }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error) { console.error(error) }
  render() { if (this.state.hasError) return <main className="min-h-screen grid place-items-center p-6"><section className="surface rounded-3xl p-8 max-w-lg text-center"><h1 className="text-2xl font-bold">Something went wrong</h1><p className="muted my-3">The workspace encountered an unexpected error.</p><button className="rounded-xl bg-indigo-600 text-white px-5 py-3" onClick={() => window.location.reload()}>Reload workspace</button></section></main>; return this.props.children }
}