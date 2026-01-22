import Button from '@mui/material/Button';
import { useState } from 'react';
import { FiCopy, FiEdit3, FiTrash2 } from 'react-icons/fi';

const UrlCard = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div
            className="p-5 rounded-2xl shadow cursor-pointer transition-all duration-500 ease-in-out bg-white"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
        >
            <div className="flex justify-between">
                <h2 className="sm:text-2xl font-bold truncate">http://localhost:5173/392d82</h2>
                <div className="flex gap-1.5">
                    <Button variant="outlined">
                        <FiCopy />
                    </Button>
                    <Button variant="outlined">
                        <FiEdit3 />
                    </Button>
                    <Button variant="outlined">
                        <FiTrash2 />
                    </Button>
                </div>
            </div>
            <p className="text-sm text-gray-400">https://excalidraw.com/</p>

            {/* Transition Container */}
            <div
                className={`transition-all duration-500 ease-in-out overflow-hidden ${
                    isOpen ? 'max-h-40 opacity-100 mt-4' : 'max-h-0 opacity-0'
                }`}
            >
                <hr className="mb-4 text-gray-300 border" />
                <div className="flex justify-between">
                    <h2 className="text-2xl font-semibold text-blue-400">54 Clicks</h2>
                    <Button variant="outlined" color="error">
                        In_Active
                    </Button>
                </div>
                <p className="text-sm text-gray-500 font-bold">Created At 21/01/2025</p>
            </div>
        </div>
    );
};
export default UrlCard;
