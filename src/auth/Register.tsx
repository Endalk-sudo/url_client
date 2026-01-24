import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { Link } from 'react-router-dom';
import { FiUser } from 'react-icons/fi';
import React, { useState } from 'react';
import { Visibility, VisibilityOff } from '@mui/icons-material'; // Icons for password toggle
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { useAuth } from '../contexts/AuthProvider';

interface FormDataType {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

const Register = () => {
    const [formData, serFormData] = useState<FormDataType>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    const [errors, setErrors] = useState<FormDataType>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { register } = useAuth();

    const [apiError, setApiError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, name } = e.target;

        serFormData((prev: FormDataType) => ({ ...prev, [name]: value }));

        if (errors[name as keyof FormDataType]) {
            setErrors((prev: FormDataType) => ({
                ...prev,
                [name]: '',
            }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors = {
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
        };

        let isValid = true;

        if (!formData.name) {
            newErrors.name = 'Name is required';
            isValid = false;
        } else if (formData.name.length < 3) {
            newErrors.name = 'Name has to greater then 3 character';
            isValid = false;
        }

        // Validate Email
        if (!formData.email) {
            newErrors.email = 'Email is required';
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid (e.g. user@test.com)';
            isValid = false;
        }

        // Validate Password
        if (!formData.password) {
            newErrors.password = 'Password is required';
            isValid = false;
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
            isValid = false;
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Password does NOT match';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log('clicked');

        if (validateForm()) {
            console.log('form data ', formData);

            try {
                const res = await register(formData.name, formData.email, formData.password, formData.confirmPassword);
                console.log('server res: ', res);
            } catch (error) {
                console.log('server error', error);
            }
        } else {
            setApiError('user NOT found');
        }
    };

    return (
        <section className="min-h-screen flex justify-center items-center px-4">
            <form
                className="bg-white flex flex-col gap-6 p-8 sm:p-10 rounded-3xl shadow-2xl w-full max-w-md"
                onSubmit={handleSubmit}
            >
                <div className="text-center">
                    <FiUser className="text-4xl mx-auto mb-2 text-blue-600" />
                    <h1 className="text-3xl font-bold text-gray-800">Register</h1>
                </div>
                {apiError && (
                    <p className="text-center text-1xl text-red-600 font-bold p-1 bg-[#e72e2e2a] rounded">
                        {apiError.toUpperCase()}
                    </p>
                )}
                <div>
                    <TextField
                        label="Enter your Name"
                        variant="outlined"
                        fullWidth
                        size="medium"
                        name="name"
                        error={!!errors.name}
                        onChange={handleChange}
                        helperText={errors.name}
                    />
                </div>
                <div>
                    <TextField
                        label="Enter your email"
                        variant="outlined"
                        fullWidth
                        size="medium"
                        name="email"
                        error={!!errors.email}
                        onChange={handleChange}
                        helperText={errors.email}
                    />
                </div>

                <div>
                    <TextField
                        label="Password"
                        variant="outlined"
                        fullWidth
                        size="medium"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        onChange={handleChange}
                        error={!!errors.password}
                        helperText={errors.password}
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

                <div>
                    <TextField
                        label="Confirm Password"
                        variant="outlined"
                        fullWidth
                        size="medium"
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        onChange={handleChange}
                        error={!!errors.confirmPassword}
                        helperText={errors.confirmPassword}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        edge="end"
                                        aria-label="toggle password visibility"
                                    >
                                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />
                </div>

                <Button variant="contained" size="large" className="bg-blue-600 hover:bg-blue-700" type="submit">
                    Register
                </Button>
                <p className="text-center text-gray-500">
                    Alredy have an account:{' '}
                    <Link to="/login" className="text-blue-700 underline">
                        Login
                    </Link>
                </p>
            </form>
        </section>
    );
};

export default Register;
