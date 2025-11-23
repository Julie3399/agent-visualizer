import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: '40px',
            background: '#0a0e27',
            color: '#ff006e',
            minHeight: '100vh',
            fontFamily: 'monospace',
          }}
        >
          <h1 style={{ color: '#00d9ff', marginBottom: '20px' }}>
            ⚠️ Something went wrong
          </h1>
          <div
            style={{
              background: '#151934',
              padding: '20px',
              borderRadius: '8px',
              border: '2px solid #ff006e',
            }}
          >
            <h2 style={{ color: '#ffbe0b', marginBottom: '10px' }}>Error:</h2>
            <pre style={{ color: '#ff006e', fontSize: '14px' }}>
              {this.state.error?.toString()}
            </pre>

            {this.state.errorInfo && (
              <>
                <h2 style={{ color: '#ffbe0b', marginTop: '20px', marginBottom: '10px' }}>
                  Stack Trace:
                </h2>
                <pre
                  style={{
                    color: '#b0b8d4',
                    fontSize: '12px',
                    overflow: 'auto',
                    maxHeight: '400px',
                  }}
                >
                  {this.state.errorInfo.componentStack}
                </pre>
              </>
            )}
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              background: '#00d9ff',
              color: '#0a0e27',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
