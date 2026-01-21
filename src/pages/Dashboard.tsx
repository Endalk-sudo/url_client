import Button from '@mui/material/Button';
import UrlCard from '../components/UrlCard';

const Dashboard = () => {
    return (
        <main className="px-5">
            <section className="sm:max-w-3xl text-2xl font-extrabold text-blue-500 h-50 mx-auto flex flex-col gap-5 items-center justify-center rounded-2xl bg-blue-100 mt-3 shadow-lg">
                Create Short URL
                <Button variant="outlined" size="medium" className="shadow-lg">
                    Create
                </Button>
            </section>
            <section className="mt-10 flex flex-col gap-2">
                <UrlCard />
                <UrlCard />
                <UrlCard />
                <UrlCard />
            </section>
        </main>
    );
};

export default Dashboard;
