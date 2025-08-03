import React from 'react';
import styled from 'styled-components';
import { FaExclamationTriangle, FaRedo } from 'react-icons/fa';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({
            error: error,
            errorInfo: errorInfo
        });
        
        // Log error to console for debugging
        console.error('Error caught by boundary:', error, errorInfo);
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <ErrorContainer>
                    <ErrorContent>
                        <FaExclamationTriangle className="error-icon" />
                        <h2>Something went wrong</h2>
                        <p>We're sorry, but something unexpected happened. Please try refreshing the page.</p>
                        
                        <div className="error-actions">
                            <button onClick={this.handleRetry} className="retry-btn">
                                <FaRedo />
                                Refresh Page
                            </button>
                        </div>

                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <details className="error-details">
                                <summary>Error Details (Development)</summary>
                                <pre>{this.state.error.toString()}</pre>
                                <pre>{this.state.errorInfo.componentStack}</pre>
                            </details>
                        )}
                    </ErrorContent>
                </ErrorContainer>
            );
        }

        return this.props.children;
    }
}

const ErrorContainer = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background: #f8f9fa;
    padding: 20px;
`;

const ErrorContent = styled.div`
    text-align: center;
    max-width: 500px;
    background: white;
    padding: 40px;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

    .error-icon {
        font-size: 64px;
        color: #dc2626;
        margin-bottom: 20px;
    }

    h2 {
        margin: 0 0 16px 0;
        color: #333;
        font-size: 24px;
    }

    p {
        color: #666;
        margin-bottom: 32px;
        line-height: 1.6;
    }

    .error-actions {
        margin-bottom: 24px;
    }

    .retry-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 12px 24px;
        background: #0066cc;
        color: white;
        border: none;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
            background: #0052a3;
            transform: translateY(-2px);
        }
    }

    .error-details {
        margin-top: 24px;
        text-align: left;
        border-top: 1px solid #e1e5e9;
        padding-top: 24px;

        summary {
            cursor: pointer;
            font-weight: 600;
            color: #666;
            margin-bottom: 12px;
        }

        pre {
            background: #f8f9fa;
            padding: 12px;
            border-radius: 6px;
            font-size: 12px;
            overflow-x: auto;
            color: #333;
            margin: 8px 0;
        }
    }
`;

export default ErrorBoundary; 