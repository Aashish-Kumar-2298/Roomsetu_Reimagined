"use client"

import React, { Component, type ErrorInfo, type ReactNode } from "react"

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  title?: string
  description?: string
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error details intentionally withheld from production console output.
  }

  private handleReset = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div
          role="alert"
          className="mx-auto my-16 flex max-w-md flex-col items-center rounded-2xl border border-border-default bg-surface p-8 text-center shadow-sm"
        >
          <h2 className="text-xl font-semibold text-ink-primary">
            {this.props.title || "Something went wrong"}
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            {this.props.description ||
              "We hit an unexpected error while rendering this section. Please try again."}
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="h-10 rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-on-primary transition-colors hover:bg-brand-hover"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => window.location.assign("/")}
              className="h-10 rounded-[10px] border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary transition-colors hover:bg-subtle"
            >
              Go home
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
