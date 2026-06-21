import React, { Component, ErrorInfo, ReactNode } from 'react';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error at React root:", error, errorInfo);
    this.setState({ errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div 
          id="react-error-boundary-container"
          className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 font-sans"
        >
          <div className="max-w-2xl w-full bg-slate-900 border border-red-900/30 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10">
            <div className="w-16 h-16 bg-red-950/50 border border-red-500/30 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
              <span className="text-2xl">⚠️</span>
            </div>
            
            <h2 className="text-xl font-bold font-sans tracking-tight text-white mb-2">
              Application Render Error
            </h2>
            <p className="text-sm text-slate-400 mb-4 leading-relaxed">
              We encountered an unexpected Javascript error while rendering the page. Below are the details of the crash:
            </p>

            <div className="bg-black/40 border border-slate-800 p-4 rounded-xl font-mono text-xs text-red-400 mb-6 overflow-x-auto max-h-[220px] whitespace-pre-wrap select-text">
              <div className="font-semibold text-white mb-1.5">{this.state.error && this.state.error.toString()}</div>
              {this.state.errorInfo && (
                <div className="text-slate-500 text-[10px]/relaxed">
                  {this.state.errorInfo.componentStack}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                localStorage.removeItem('mogadishu_expenses_v1');
                window.location.reload();
              }}
              className="px-4 py-2 text-xs font-semibold font-sans bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition duration-150 shadow-md cursor-pointer"
            >
              Clear Cached App Data & Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
