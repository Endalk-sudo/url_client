/**
 * Register.tsx
 * 
 * Registration page component for the URL shortener application.
 * Handles new user account creation.
 * 
 * Features:
 * - Form validation (name, email, password, confirm password)
 * - Password visibility toggles
 * - Password strength feedback
 * - Error message display
 * - Redirect to dashboard on success
 */

import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiUserPlus } from 'react-icons/fi';
import React, { useState } from 'react';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { useAuth } from '../contexts/AuthProvider';
import { toast } from 'react-hot-toast';

// Form data structure
interface FormDataType {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();

    // Form state
    const [formData, setFormData] = useState<FormDataType>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    // Validation error state
    const [errors, setErrors] = useState<FormDataType>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    // UI state
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [apiError, setApiError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    /**
     * Handle input field changes
     * Updates form data and clears relevant errors
     */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, name } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        // Clear field error when user starts typing
        if (errors[name as keyof FormDataType]) {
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
        const newErrors = { name: '', email: '', password: '', confirmPassword: '' };
        let isValid = true;

        // Name validation
        if (!formData.name) {
            newErrors.name = 'Name is required';
            isValid = false;
        } else if (formData.name.length < 3) {
            newErrors.name = 'Name must be at least 3 characters';
            isValid = false;
        }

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

        // Confirm password validation
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
            isValid = false;
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    /**
     * Handle form submission
     * Validates form, calls register API, and handles response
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
            const result = await register(
                formData.name, 
                formData.email, 
                formData.password, 
                formData.confirmPassword
            );

            if (result.success) {
                toast.success('Account created successfully!');
                navigate('/dashboard');
            } else {
                const errorMsg = result.msg || 'Registration failed. Please try again.';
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
        <section className="min-h-screen flex justify-center items-center px-4 py-8 bg-gray-50">
            <form
                className="bg-white flex flex-col gap-5 p-8 sm:p-10 rounded-3xl shadow-2xl w-full max-w-md"
                onSubmit={handleSubmit}
            >
                {/* Header */}
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                        <FiUserPlus className="text-3xl text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Join SnapLink to start shortening URLs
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

                {/* Name Field */}
                <TextField
                    label="Full Name"
                    variant="outlined"
                    fullWidth
                    size="medium"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    error={!!errors.name}
                    onChange={handleChange}
                    helperText={errors.name}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <FiUser className="text-gray-400" />
                            </InputAdornment>
                        ),
                    }}
                />

                {/* Email Field */}
                <TextField
                    label="Email Address"
                    variant="outlined"
                    fullWidth
                    size="medium"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    error={!!errors.email}
                    onChange={handleChange}
                    helperText={errors.email}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <FiMail className="text-gray-400" />
                            </InputAdornment>
                        ),
                    }}
                />

                {/* Password Field */}
                <TextField
                    label="Password"
                    variant="outlined"
                    fullWidth
                    size="medium"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    error={!!errors.password}
                    helperText={errors.password || 'At least 6 characters'}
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

                {/* Confirm Password Field */}
                <TextField
                    label="Confirm Password"
                    variant="outlined"
                    fullWidth
                    size="medium"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    error={!!errors.confirmPassword}
                    helperText={errors.confirmPassword}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <FiLock className="text-gray-400" />
                            </InputAdornment>
                        ),
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton 
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                                    edge="end"
                                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />

                {/* Submit Button */}
                <Button 
                    variant="contained" 
                    size="large" 
                    className="bg-blue-600 hover:bg-blue-700" 
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <span className="flex items-center gap-2">
                            <CircularProgress size={20} color="inherit" />
                            Creating Account...
                        </span>
                    ) : (
                        'Create Account'
                    )}
                </Button>

                {/* Login Link */}
                <p className="text-center text-gray-500 text-sm">
                    Already have an account?{' '}
                    <Link to="/login" className="text-blue-700 font-bold hover:underline">
                        Sign In
                    </Link>
                </p>
            </form>
        </section>
    );
};

export default Register;
