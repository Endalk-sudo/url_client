/**
 * main.tsx
 * 
 * Application entry point.
 * Sets up React, providers, and renders the app to the DOM.
 * 
 * Provider Order (outside to inside):
 * 1. AuthProvider  - Auth state must be available to all components
 * 2. ModalProvider - Modal state for URL create/edit
 * 3. BrowserRouter - React Router for navigation
 * 4. App           - Main application component
 */

import { createRoot } from 'react-dom/client';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import ModalProvider from './contexts/ModalProvider.tsx';
import AuthProvider from './contexts/AuthProvider.tsx';

// Get the root element and render the app
const rootElement = document.getElementById('root');

if (!rootElement) {
    throw new Error('Root element not found. Make sure there is a div with id="root" in index.html');
}

createRoot(rootElement).render(
    // AuthProvider: Provides user, auth methods, and token management
    <AuthProvider>
        {/* ModalProvider: Provides modal state for URL operations */}
        <ModalProvider>
            {/* BrowserRouter: Enables client-side routing */}
            <BrowserRouter>
                {/* App: Main application with routes and layout */}
                <App />
            </BrowserRouter>
        </ModalProvider>
    </AuthProvider>,
);
