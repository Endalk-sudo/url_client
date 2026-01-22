import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import { FiX } from 'react-icons/fi';
import { useModal } from '../contexts/ModalProvider';
import type React from 'react';

const CreateModal = () => {
    const { setIsModalOpen, setModalInput } = useModal();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setModalInput(e.target.value);
        console.log(e.target.value);
    };

    return (
        <section className="fixed top-0 right-0 left-0 bottom-0 bg-[rgba(0,0,0,0.3)] z-50 flex justify-center items-center shadow-4xl">
            <div className="opacity-100 text-black bg-white p-20 rounded-2xl sm:w-2xl h-50 flex flex-col justify-center gap-6 relative">
                <button
                    className="absolute top-4 right-4 cursor-pointer scale-160"
                    onClick={() => setIsModalOpen(false)}
                >
                    <FiX />
                </button>
                <div className="text-2xl flex justify-center items-center gap-3">
                    URL:{' '}
                    <TextField
                        id="outlined-basic"
                        onChange={handleChange}
                        label="Long-url"
                        variant="outlined"
                        className="w-2xl"
                    />
                </div>
                <Button variant="contained">Create</Button>
            </div>
        </section>
    );
};

export default CreateModal;
