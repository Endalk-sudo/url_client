import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { FiX, FiLink } from 'react-icons/fi';
import { useModal } from '../contexts/ModalProvider';
import type React from 'react';

const CreateModal = () => {
    const { setIsModalOpen, setModalInput } = useModal();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setModalInput(e.target.value);
        console.log(e.target.value);
    };

    return (
        <section className="fixed inset-0 bg-[rgba(0,0,0,0.4)] z-50 flex justify-center items-center">
            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl w-full max-w-md flex flex-col gap-4 relative">
                <button
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl cursor-pointer"
                    onClick={() => setIsModalOpen(false)}
                >
                    <FiX />
                </button>
                <h2 className="text-2xl font-bold text-center mb-4 flex items-center justify-center gap-2">
                    <FiLink /> Create Short URL
                </h2>
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-700">Enter Long URL</label>
                    <TextField
                        id="outlined-basic"
                        onChange={handleChange}
                        label="Long URL"
                        variant="outlined"
                        fullWidth
                    />
                </div>
                <Button variant="contained" size="large" className="mt-4 bg-blue-600 hover:bg-blue-700">
                    Create Short URL
                </Button>
            </div>
        </section>
    );
};

export default CreateModal;
