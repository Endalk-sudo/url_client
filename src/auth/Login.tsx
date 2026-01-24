import React, { useState } from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { Link } from 'react-router-dom';
import { FiUser } from 'react-icons/fi';
import { Visibility, VisibilityOff } from '@mui/icons-material'; // Icons for password toggle
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { useAuth } from '../contexts/AuthProvider';

// Interface defining the shape of our form data
interface LoginFormData {
    email: string;
    password: string;
}

const Login = () => {
    // State to hold the input values
    const [formData, setFormData] = useState<LoginFormData>({
        email: '',
        password: '',
    });

    // State to hold validation error messages
    const [errors, setErrors] = useState<LoginFormData>({
        email: '',
        password: '',
    });

    // State to toggle password visibility (true = show text, false = show dots)
    const [showPassword, setShowPassword] = useState(false);

    const [apiError, setApiError] = useState('');

    const { login } = useAuth();

    /**
     * Handles input changes.
     * Updates the specific field in formData based on the input's 'name' attribute.
     */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, name } = e.target;

        // Update state dynamically using computed property name [name]
        setFormData((prev) => ({ ...prev, [name]: value }));

        // Clear error for this field as soon as the user starts typing
        if (errors[name as keyof LoginFormData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    /**
     * Validates the form data before submission.
     * Returns true if valid, false otherwise.
     */
    const validateForm = (): boolean => {
        const newErrors = { email: '', password: '' };
        let isValid = true;

        // Email Validation
        if (!formData.email) {
            newErrors.email = 'Email is required';
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email format is invalid';
            isValid = false;
        }

        // Password Validation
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
     * Handles form submission.
     * Prevents default page reload, validates data, and processes login.
     */
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (validateForm()) {
            try {
                const res = await login(formData.email, formData.password);
                console.log(res);
            } catch (error) {
                console.log('error', error);
            }
        } else {
            console.log('Login Failed: Validation Errors');
            setApiError('user NOT found');
        }
    };

    return (
        <section className="min-h-screen flex justify-center items-center px-4 bg-gray-50">
            <form
                className="bg-white flex flex-col gap-6 p-8 sm:p-10 rounded-3xl shadow-2xl w-full max-w-md"
                onSubmit={handleSubmit}
            >
                {/* Header Section */}
                <div className="text-center">
                    <FiUser className="text-4xl mx-auto mb-2 text-blue-600" />
                    <h1 className="text-3xl font-bold text-gray-800">Welcome Back</h1>
                    <p className="text-gray-500 text-sm mt-1">Please enter your details to sign in</p>
                </div>

                {apiError && (
                    <p className="text-center text-1xl text-red-600 font-bold p-1 bg-[#e72e2e2a] rounded">
                        {apiError.toUpperCase()}
                    </p>
                )}

                {/* Email Field */}
                <div>
                    <TextField
                        label="Email Address"
                        variant="outlined"
                        fullWidth
                        size="medium"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        error={!!errors.email} // Helper to turn the border red if error exists
                        helperText={errors.email} // Displays the error message below input
                    />
                </div>

                {/* Password Field with Visibility Toggle */}
                <div>
                    <TextField
                        label="Password"
                        variant="outlined"
                        fullWidth
                        size="medium"
                        name="password"
                        // Toggle type between 'password' and 'text'
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={handleChange}
                        error={!!errors.password}
                        helperText={errors.password}
                        // Add the eye icon inside the input box
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowPassword(!showPassword)}
                                        edge="end"
                                        aria-label="toggle password visibility"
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
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 shadow-md"
                >
                    Sign In
                </Button>

                {/* Footer Link to Register */}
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
