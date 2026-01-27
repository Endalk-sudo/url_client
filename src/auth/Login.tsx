/**
 * Login.tsx
 * 
 * Login page component for the URL shortener application.
 * Handles user authentication with email and password.
 * 
 * Features:
 * - Form validation (email format, password length)
 * - Password visibility toggle
 * - Error message display
 * - Redirect to dashboard on success
 */

import React, { useState } from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock } from 'react-icons/fi';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { useAuth } from '../contexts/AuthProvider';
import { toast } from 'react-hot-toast';

// Form data structure
interface LoginFormData {
    email: string;
    password: string;
}

const Login = () => {
    // Form state
    const [formData, setFormData] = useState<LoginFormData>({ 
        email: '', 
        password: '' 
    });
    
    // Validation error state
    const [errors, setErrors] = useState<LoginFormData>({ 
        email: '', 
        password: '' 
    });
    
    // UI state
    const [showPassword, setShowPassword] = useState(false);
    const [apiError, setApiError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Hooks
    const { login } = useAuth();
    const navigate = useNavigate();

    /**
     * Handle input field changes
     * Updates form data and clears relevant errors
     */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, name } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        
        // Clear field error when user starts typing
        if (errors[name as keyof LoginFormData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
        
        // Clear API error when user modifies form
        setApiError('');
    };

    /**
     * Validate form before submission
     * @returns boolean indicating if form is valid
     */
    const validateForm = (): boolean => {
        const newErrors = { email: '', password: '' };
        let isValid = true;

        // Email validation
        if (!formData.email) {
            newErrors.email = 'Email is required';
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
            isValid = false;
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = 'Password is required';
            isValid = false;
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    /**
     * Handle form submission
     * Validates form, calls login API, and handles response
     */
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setApiError('');

        // Validate before submitting
        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            const result = await login(formData.email, formData.password);

            if (result.success) {
                toast.success('Welcome back!');
                navigate('/dashboard');
            } else {
                const errorMsg = result.msg || 'Login failed. Please try again.';
                setApiError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (error) {
            setApiError('An unexpected error occurred. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="min-h-screen flex justify-center items-center px-4 bg-gray-50">
            <form
                className="bg-white flex flex-col gap-6 p-8 sm:p-10 rounded-3xl shadow-2xl w-full max-w-md"
                onSubmit={handleSubmit}
            >
                {/* Header */}
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                        <FiUser className="text-3xl text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800">Welcome Back</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Please enter your details to sign in
                    </p>
                </div>

                {/* API Error Message */}
                {apiError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-center text-sm text-red-600 font-medium">
                            {apiError}
                        </p>
                    </div>
                )}

                {/* Email Field */}
                <div>
                    <TextField
                        label="Email Address"
                        variant="outlined"
                        fullWidth
                        size="medium"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        error={!!errors.email}
                        helperText={errors.email}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <FiMail className="text-gray-400" />
                                </InputAdornment>
                            ),
                        }}
                    />
                </div>

                {/* Password Field */}
                <div>
                    <TextField
                        label="Password"
                        variant="outlined"
                        fullWidth
                        size="medium"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={formData.password}
                        onChange={handleChange}
                        error={!!errors.password}
                        helperText={errors.password}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <FiLock className="text-gray-400" />
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton 
                                        onClick={() => setShowPassword(!showPassword)} 
                                        edge="end"
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />
                </div>

                {/* Submit Button */}
                <Button
                    variant="contained"
                    size="large"
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 shadow-md"
                >
                    {isSubmitting ? (
                        <span className="flex items-center gap-2">
                            <CircularProgress size={20} color="inherit" />
                            Signing In...
                        </span>
                    ) : (
                        'Sign In'
                    )}
                </Button>

                {/* Register Link */}
                <p className="text-center text-gray-500 text-sm">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-blue-700 font-bold hover:underline">
                        Register
                    </Link>
                </p>
            </form>
        </section>
    );
};

export default Login;
