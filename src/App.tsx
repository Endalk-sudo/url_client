import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Navbar from './components/Navbar';
import CreateModal from './components/CreateModal';
import { useModal } from './contexts/ModalProvider';
import Login from './auth/Login';
import Register from './auth/Register';

const App = () => {
    const { isModalOpen } = useModal();

    return (
        <main className=" bg-slate-50 text-slate-900 font-sans">
            <section className="max-w-7xl mx-auto min-h-screen">
                <Navbar />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Routes>
                {isModalOpen && <CreateModal />}
            </section>
        </main>
    );
};

export default App;
