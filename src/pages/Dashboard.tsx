import Button from '@mui/material/Button';
import UrlCard from '../components/UrlCard';
import { useModal } from '../contexts/ModalProvider';
import { FiLink } from 'react-icons/fi';

const Dashboard = () => {
    const { setIsModalOpen } = useModal();
    return (
        <main className="px-4 py-8 max-w-7xl mx-auto">
            <section className="max-w-4xl mx-auto mt-8 p-6 sm:p-8 bg-gradient-to-r from-blue-400 to-purple-100 text-white rounded-2xl shadow-xl flex flex-col items-center justify-center gap-6">
                <FiLink className="text-6xl" />
                <h1 className="text-3xl font-bold text-center">Create Short URL</h1>
                <Button
                    variant="contained"
                    size="large"
                    className="bg-white text-blue-600 hover:bg-gray-100 shadow-lg"
                    onClick={() => setIsModalOpen(true)}
                >
                    Create New URL
                </Button>
            </section>
            <section className="mt-10">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">Your Shortened URLs</h2>
                <div className="grid grid-cols-1 gap-6">
                    <UrlCard />
                    <UrlCard />
                    <UrlCard />
                    <UrlCard />
                </div>
            </section>
        </main>
    );
};

export default Dashboard;
