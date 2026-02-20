import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error', error, errorInfo);
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <div className="min-h-[400px] flex flex-col items-center justify-center p-8 text-center bg-white rounded-xl shadow-sm border border-slate-100">
                    <div className="bg-red-50 p-4 rounded-full text-red-600 mb-6">
                        <AlertTriangle size={48} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Something went wrong</h2>
                    <p className="text-slate-500 mb-8 max-w-md mx-auto">
                        We encountered an unexpected error. Please try refreshing the page or contact support if the issue persists.
                    </p>
                    <div className="flex gap-4">
                        <button
                            onClick={this.handleReset}
                            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm font-medium"
                        >
                            <RefreshCw size={18} />
                            Refresh Page
                        </button>
                        <a
                            href="/"
                            className="flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition font-medium"
                        >
                            <Home size={18} />
                            Go to Dashboard
                        </a>
                    </div>
                    {process.env.NODE_ENV !== 'production' && (
                        <div className="mt-8 p-4 bg-slate-50 rounded-lg text-left overflow-auto max-w-2xl w-full">
                            <p className="text-xs font-mono text-red-500">{this.state.error?.toString()}</p>
                        </div>
                    )}
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
