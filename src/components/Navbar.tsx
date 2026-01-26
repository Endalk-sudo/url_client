/**
 * Navbar.tsx
 * 
 * Main navigation component displayed on all pages.
 * Shows different content based on authentication state:
 * - Logged out: Login/Register buttons
 * - Logged in: Logout button
 */

import Button from '@mui/material/Button';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthProvider';
import { useState } from 'react';

/**
 * Custom SVG Logo Component
 * A stylized link icon representing URL shortening
 */
const Logo = ({ className = 'w-10 h-10 mr-3 inline' }) => {
    return (
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
            {/* Left Link Fragment */}
            <path
                d="M9 17H7C4.23858 17 2 14.7614 2 12C2 9.23858 4.23858 7 7 7H9"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
            />

            {/* Right Link Fragment */}
            <path
                d="M15 7H17C19.7614 7 22 9.23858 22 12C22 14.7614 19.7614 17 17 17H15"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
            />

            {/* The "Shortened" Center Bolt/Bridge */}
            <path d="M8 12H16" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 1" />

            {/* Center Compression Point */}
            <circle cx="12" cy="12" r="2" fill="#10B981" />
        </svg>
    );
};

const Navbar = () => {
    // Get auth state and logout function from context
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    
    // Local loading state for logout button
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    /**
     * Handle logout button click
     * Calls the logout function and handles the response
     */
    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            const result = await logout();
            if (result.success) {
                console.log('Logout successful');
                // Navigation happens automatically via ProtectedRoute redirect
            } else {
                console.log('Logout had issues:', result.msg);
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <nav className="w-full p-5 flex justify-between items-center shadow-md bg-white">
            {/* Logo and Brand Name */}
            <div className="text-2xl font-bold">
                <Link to="/" className="flex items-center hover:opacity-80 transition-opacity">
                    <Logo />
                    <span>SnapLink</span>
                </Link>
            </div>

            {/* Auth Buttons - conditionally rendered based on auth state */}
            {user ? (
                // Logged in: Show logout button
                <Button 
                    variant="contained" 
                    size="medium" 
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                >
                    {isLoggingOut ? 'Logging out...' : 'Logout'}
                </Button>
            ) : (
                // Logged out: Show login/register buttons
                <div className="flex gap-4">
                    <Button 
                        variant="outlined" 
                        size="medium" 
                        onClick={() => navigate('/login')}
                    >
                        Login
                    </Button>
                    <Button 
                        variant="contained" 
                        size="medium" 
                        onClick={() => navigate('/register')}
                    >
                        Register
                    </Button>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
