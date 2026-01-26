/**
 * Home.tsx
 * 
 * Landing page for the URL shortener application.
 * Displays hero section, feature highlights, and CTA.
 * 
 * For unauthenticated users: Encourages registration
 * For authenticated users: Directs to dashboard
 */

import Button from '@mui/material/Button';
import { Link, useNavigate } from 'react-router-dom';
import { FiZap, FiBarChart2, FiSettings, FiLink } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthProvider';

const Home = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    return (
        <main className="px-5">
            {/* Hero Section */}
            <section className="text-center py-20">
                {/* Main Heading */}
                <h1 className="text-5xl font-bold text-blue-600 mb-4">
                    Welcome to SnapLink
                </h1>
                
                {/* Subheading */}
                <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                    Shorten your long URLs into clean, shareable links. Track clicks, manage your links, and more with
                    SnapLink.
                </p>

                {/* CTA Button */}
                <div className="flex justify-center gap-4 mb-8">
                    {user ? (
                        // Authenticated: Go to Dashboard
                        <Button 
                            variant="contained" 
                            size="large" 
                            onClick={() => navigate('/dashboard')}
                            startIcon={<FiLink />}
                        >
                            Go to Dashboard
                        </Button>
                    ) : (
                        // Not authenticated: Register/Login options
                        <>
                            <Button 
                                variant="contained" 
                                size="large" 
                                onClick={() => navigate('/register')}
                            >
                                Get Started Free
                            </Button>
                            <Button 
                                variant="outlined" 
                                size="large" 
                                onClick={() => navigate('/login')}
                            >
                                Sign In
                            </Button>
                        </>
                    )}
                </div>
            </section>

            {/* Features Section */}
            <section className="py-16">
                <h2 className="text-3xl font-bold text-center mb-12">Why Choose SnapLink?</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Feature 1: Speed */}
                    <div className="text-center p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                        <div className="w-12 h-12 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                            <FiZap className="text-2xl text-blue-600" />
                        </div>
                        <h3 className="text-xl font-semibold mb-4">Fast & Reliable</h3>
                        <p className="text-gray-600">
                            Generate short links in seconds with our high-performance service.
                        </p>
                    </div>

                    {/* Feature 2: Analytics */}
                    <div className="text-center p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                        <div className="w-12 h-12 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                            <FiBarChart2 className="text-2xl text-green-600" />
                        </div>
                        <h3 className="text-xl font-semibold mb-4">Track Analytics</h3>
                        <p className="text-gray-600">
                            Monitor clicks and engagement with detailed analytics.
                        </p>
                    </div>

                    {/* Feature 3: Management */}
                    <div className="text-center p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                        <div className="w-12 h-12 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
                            <FiSettings className="text-2xl text-purple-600" />
                        </div>
                        <h3 className="text-xl font-semibold mb-4">Easy Management</h3>
                        <p className="text-gray-600">
                            Edit, delete, and organize your links from your dashboard.
                        </p>
                    </div>
                </div>
            </section>

            {/* Call to Action Section */}
            <section className="text-center py-16 bg-blue-50 rounded-lg mb-8">
                <h2 className="text-3xl font-bold mb-4">Get Started Today</h2>
                <p className="text-gray-600 mb-8">
                    Join thousands of users shortening URLs effortlessly.
                </p>
                {user ? (
                    <Button 
                        variant="contained" 
                        size="large" 
                        onClick={() => navigate('/dashboard')}
                    >
                        Go to Dashboard
                    </Button>
                ) : (
                    <Button 
                        variant="contained" 
                        size="large" 
                        onClick={() => navigate('/register')}
                    >
                        Create Free Account
                    </Button>
                )}
            </section>
        </main>
    );
};

export default Home;
