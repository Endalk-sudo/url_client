/**
 * CreateModal.tsx
 * 
 * Modal component for creating and editing shortened URLs.
 * Uses shared modal context to determine mode (create vs edit)
 * and to manage form state.
 * 
 * Flow:
 * 1. User opens modal (from Dashboard or Home)
 * 2. Modal displays based on isEdit flag (create or edit mode)
 * 3. User enters/modifies URL
 * 4. On submit, sets isClicked or isEditClicked flag
 * 5. Dashboard useEffect detects flag and makes API call
 * 6. Dashboard closes modal on success
 */

import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { FiX, FiLink } from 'react-icons/fi';
import { useModal } from '../contexts/ModalProvider';
import type React from 'react';

const CreateModal = () => {
    // Destructure all needed values from modal context
    const {
        modalInput,
        setModalInput,
        setIsClicked,
        isLoading,
        setIsLoading,
        isEdit,
        setIsModalOpen,
        setIsEdit,
        setEditUrlId,
        setCurrentUrlData,
        setIsEditClicked, // Fixed: Now properly imported
    } = useModal();

    /**
     * Handle input change
     * Updates the modal input value in context
     */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setModalInput(e.target.value);
    };

    /**
     * Handle modal close
     * Resets all modal-related state to initial values
     */
    const handleClose = () => {
        setIsModalOpen(false);
        setModalInput('');
        setIsEdit(false);
        setEditUrlId(null);
        setCurrentUrlData(null);
    };

    /**
     * Handle form submission
     * Sets the appropriate trigger flag based on mode
     * The actual API call is handled by Dashboard useEffect
     */
    const handleClick = () => {
        // Validate input
        if (!modalInput.trim()) {
            return; // Don't submit empty URLs
        }

        if (isEdit) {
            // Trigger edit flow in Dashboard
            setIsEditClicked(true);
        } else {
            // Trigger create flow in Dashboard
            setIsClicked(true);
        }
        setIsLoading(true);
    };

    return (
        <section 
            className="fixed inset-0 bg-[rgba(0,0,0,0.4)] z-50 flex justify-center items-center"
            // Close modal when clicking backdrop
            onClick={handleClose}
        >
            {/* Modal content - stop propagation to prevent closing when clicking inside */}
            <div 
                className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl w-full max-w-md flex flex-col gap-4 relative"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl cursor-pointer"
                    onClick={handleClose}
                    aria-label="Close modal"
                >
                    <FiX />
                </button>

                {/* Modal header */}
                <h2 className="text-2xl font-bold text-center mb-4 flex items-center justify-center gap-2">
                    <FiLink /> {isEdit ? 'Edit URL' : 'Create Short URL'}
                </h2>

                {/* URL input field */}
                <div className="flex flex-col gap-2">
                    <label htmlFor="url-input" className="text-sm font-medium text-gray-700">
                        {isEdit ? 'Update Long URL' : 'Enter Long URL'}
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

                {/* Submit button */}
                <Button
                    variant="contained"
                    size="large"
                    className="mt-4 bg-blue-600 hover:bg-blue-700"
                    onClick={handleClick}
                    disabled={isLoading || !modalInput.trim()}
                >
                    {isLoading 
                        ? (isEdit ? 'Updating...' : 'Creating...') 
                        : (isEdit ? 'Update URL' : 'Create Short URL')
                    }
                </Button>
            </div>
        </section>
    );
};

export default CreateModal;
