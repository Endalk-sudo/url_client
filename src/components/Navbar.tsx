import Button from '@mui/material/Button';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthProvider';

const Logo = ({ className = 'w-10 h-10 mr-3 inline' }) => {
    return (
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
            {/* Left Link Fragment */}
            <path
                d="M9 17H7C4.23858 17 2 14.7614 2 12C2 9.23858 4.23858 7 7 7H9"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
            />

            {/* Right Link Fragment */}
            <path
                d="M15 7H17C19.7614 7 22 9.23858 22 12C22 14.7614 19.7614 17 17 17H15"
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
            />

            {/* The "Shortened" Center Bolt/Bridge */}
            <path d="M8 12H16" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 1" />

            {/* Center Compression Point */}
            <circle cx="12" cy="12" r="2" fill="#10B981" />
        </svg>
    );
};

const Navbar = () => {
    const { logout, setLoading } = useAuth();

    const handleLogout = async () => {
        try {
            setLoading(true);
            const res = await logout();
            console.log('res', res);
        } catch (error) {
            console.log('error', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <nav className="w-full p-5 flex justify-between items-center shadow-md ">
            <div className="text-2xl font-bold">
                <Link to="/">
                    <Logo /> SnapLink
                </Link>
            </div>
            <Button variant="contained" size="medium" onClick={handleLogout}>
                Logout
            </Button>
        </nav>
    );
};

export default Navbar;
