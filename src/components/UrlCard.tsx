import Button from '@mui/material/Button';
import { FiCopy, FiEdit3, FiTrash2 } from 'react-icons/fi';

const UrlCard = () => {
    return (
        <div className="p-5 rounded-2xl shadow cursor-pointer">
            <div className="flex justify-between">
                <h2 className="sm:text-2xl font-bold">http://localhost:5173/392d82</h2>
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
            <p className="text-sm text-gray-600">https://excalidraw.com/</p>
        </div>
    );
};

export default UrlCard;
