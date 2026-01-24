import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useModal } from '../contexts/ModalProvider';

const Home = () => {
    const { setIsModalOpen } = useModal();

    return (
        <main className="px-5">
            {/* Hero Section */}
            <section className="text-center py-20">
                <h1 className="text-5xl font-bold text-blue-600 mb-4">Welcome to SnapLink</h1>
                <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                    Shorten your long URLs into clean, shareable links. Track clicks, manage your links, and more with
                    SnapLink.
                </p>
                <div className="flex justify-center gap-4 mb-8">
                    <TextField
                        label="Enter your long URL"
                        variant="outlined"
                        className="w-full max-w-md"
                        size="medium"
                    />
                    <Button variant="contained" size="large" onClick={() => setIsModalOpen(true)}>
                        Shorten URL
                    </Button>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-16">
                <h2 className="text-3xl font-bold text-center mb-12">Why Choose SnapLink?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="text-center p-6 bg-white rounded-lg shadow">
                        <h3 className="text-xl font-semibold mb-4">Fast & Reliable</h3>
                        <p className="text-gray-600">
                            Generate short links in seconds with our high-performance service.
                        </p>
                    </div>
                    <div className="text-center p-6 bg-white rounded-lg shadow">
                        <h3 className="text-xl font-semibold mb-4">Track Analytics</h3>
                        <p className="text-gray-600">Monitor clicks and engagement with detailed analytics.</p>
                    </div>
                    <div className="text-center p-6 bg-white rounded-lg shadow">
                        <h3 className="text-xl font-semibold mb-4">Easy Management</h3>
                        <p className="text-gray-600">Edit, delete, and organize your links from your dashboard.</p>
                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="text-center py-16 bg-blue-50 rounded-lg">
                <h2 className="text-3xl font-bold mb-4">Get Started Today</h2>
                <p className="text-gray-600 mb-8">Join thousands of users shortening URLs effortlessly.</p>
                <Button variant="contained" size="large" href="/dashboard">
                    Go to Dashboard
                </Button>
            </section>
        </main>
    );
};

export default Home;
