import Button from '@mui/material/Button';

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
    return (
        <nav className="w-full p-5 flex justify-between items-center shadow ">
            <div className="text-2xl font-bold">
                <Logo /> SnapLink
            </div>
            <Button variant="contained" size="medium">
                Logout
            </Button>
        </nav>
    );
};

export default Navbar;
