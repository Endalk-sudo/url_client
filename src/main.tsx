/**
 * main.tsx
 *
 * Application entry point.
 * Sets up React, providers, and renders the app to the DOM.
 *
 * Provider Order (outside to inside):
 * 1. QueryClientProvider - React Query for server state management
 * 2. AuthProvider        - Auth state must be available to all components
 * 3. BrowserRouter       - React Router for navigation
 * 4. App                 - Main application component
 */

import { createRoot } from 'react-dom/client';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.tsx';
import AuthProvider from './contexts/AuthProvider.tsx';

// Create a client for React Query
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30 * 1000, // 30 seconds
            refetchOnWindowFocus: true,
            retry: 1,
        },
    },
});

// Get the root element and render the app
const rootElement = document.getElementById('root');

if (!rootElement) {
    throw new Error('Root element not found. Make sure there is a div with id="root" in index.html');
}

createRoot(rootElement).render(
    // QueryClientProvider: React Query for server state management
    <QueryClientProvider client={queryClient}>
        {/* AuthProvider: Provides user, auth methods, and token management */}
        <AuthProvider>
            {/* BrowserRouter: Enables client-side routing */}
            <BrowserRouter>
                {/* App: Main application with routes and layout */}
                <App />
            </BrowserRouter>
        </AuthProvider>
    </QueryClientProvider>,
);
