import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Navbar from './components/Navbar';

const App = () => {
    return (
        <main className=" bg-slate-50 text-slate-900 font-sans">
            <section className="max-w-7xl mx-auto min-h-screen">
                <Navbar />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                </Routes>
            </section>
        </main>
    );
};

export default App;
