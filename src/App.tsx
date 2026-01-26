/**
 * App.tsx
 * 
 * Root component for the URL shortener application.
 * Sets up routing, protected routes, and global components.
 * 
 * Route Structure:
 * - / (Home)           - Landing page (public)
 * - /login             - Login page (public, redirects if authenticated)
 * - /register          - Register page (public, redirects if authenticated)
 * - /dashboard         - Dashboard (protected, requires authentication)
 * 
 * Components:
 * - Navbar             - Global navigation (always visible)
 * - CreateModal        - URL create/edit modal (conditionally rendered)
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Navbar from './components/Navbar';
import CreateModal from './components/CreateModal';
import { useModal } from './contexts/ModalProvider';
import Login from './auth/Login';
import Register from './auth/Register';
import { useAuth } from './contexts/AuthProvider';
import CircularProgress from '@mui/material/CircularProgress';

/**
 * ProtectedRoute Component
 * 
 * Wraps routes that require authentication.
 * Shows loading spinner while checking auth state.
 * Redirects to login if user is not authenticated.
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const { user, loading } = useAuth();

    // Show loading spinner while checking authentication
    if (loading) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <CircularProgress size={48} />
                <span className="ml-4 text-gray-600">Loading...</span>
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Render protected content
    return <>{children}</>;
};

/**
 * PublicRoute Component
 * 
 * Wraps public routes like login/register.
 * Redirects authenticated users away from these pages
 * to prevent accessing login when already logged in.
 */
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAuth();

    // Redirect to dashboard if already authenticated
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    // Render public content
    return <>{children}</>;
};

/**
 * Main App Component
 * Sets up the application layout and routing
 */
const App = () => {
    // Get modal state to conditionally render modal
    const { isModalOpen } = useModal();

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Main content container with max width */}
            <section className="max-w-7xl mx-auto min-h-screen flex flex-col">
                {/* Global navigation bar */}
                <Navbar />

                {/* Route definitions */}
                <Routes>
                    {/* Public: Landing page */}
                    <Route path="/" element={<Home />} />

                    {/* Protected: Dashboard (requires auth) */}
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Public: Login (redirects if authenticated) */}
                    <Route
                        path="/login"
                        element={
                            <PublicRoute>
                                <Login />
                            </PublicRoute>
                        }
                    />

                    {/* Public: Register (redirects if authenticated) */}
                    <Route
                        path="/register"
                        element={
                            <PublicRoute>
                                <Register />
                            </PublicRoute>
                        }
                    />

                    {/* Catch-all: Redirect unknown routes to home */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>

                {/* Global modal for URL create/edit */}
                {isModalOpen && <CreateModal />}
            </section>
        </main>
    );
};

export default App;
