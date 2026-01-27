/**
 * CreateModal.tsx
 * 
 * Modal component for creating and editing shortened URLs.
 * Uses props for state and callbacks to handle inputs and closing.
 */

import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { FiX, FiLink } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import type React from 'react';

interface CreateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (url: string) => Promise<void>;
    initialValue?: string;
    isLoading: boolean;
    title: string;
    buttonText: string;
}

const CreateModal = ({ 
    isOpen, 
    onClose, 
    onSubmit, 
    initialValue = '', 
    isLoading,
    title,
    buttonText
}: CreateModalProps) => {
    const [modalInput, setModalInput] = useState(initialValue);

    // Sync input with initialValue when it changes (relevant for Edit mode)
    useEffect(() => {
        setModalInput(initialValue);
    }, [initialValue]);

    if (!isOpen) return null;

    /**
     * Handle input change
     */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setModalInput(e.target.value);
    };

    /**
     * Handle form submission
     */
    const handleSubmit = async () => {
        if (!modalInput.trim()) return;
        await onSubmit(modalInput);
    };

    return (
        <section 
            className="fixed inset-0 bg-[rgba(0,0,0,0.4)] z-50 flex justify-center items-center"
            onClick={onClose}
        >
            <div 
                className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl w-full max-w-md flex flex-col gap-4 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl cursor-pointer"
                    onClick={onClose}
                    aria-label="Close modal"
                >
                    <FiX />
                </button>

                <h2 className="text-2xl font-bold text-center mb-4 flex items-center justify-center gap-2">
                    <FiLink /> {title}
                </h2>

                <div className="flex flex-col gap-2">
                    <label htmlFor="url-input" className="text-sm font-medium text-gray-700">
                        Long URL
                    </label>
                    <TextField
                        id="url-input"
                        onChange={handleChange}
                        label="Long URL"
                        variant="outlined"
                        fullWidth
                        value={modalInput}
                        placeholder="https://example.com/very-long-url"
                    />
                </div>

                <Button
                    variant="contained"
                    size="large"
                    className="mt-4 bg-blue-600 hover:bg-blue-700"
                    onClick={handleSubmit}
                    disabled={isLoading || !modalInput.trim()}
                >
                    {isLoading ? 'Processing...' : buttonText}
                </Button>
            </div>
        </section>
    );
};

export default CreateModal;
