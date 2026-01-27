/**
 * Dashboard.tsx
 * 
 * Main dashboard page for authenticated users.
 * Displays all shortened URLs and provides CRUD operations.
 * 
 * Features:
 * - List all user's shortened URLs
 * - Create new short URLs (via modal)
 * - Edit existing URLs (via modal)
 * - Delete URLs with confirmation
 * - Activate/Deactivate URLs
 * - Copy short URL to clipboard
 * - Click count tracking display
 */

import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import UrlCard from '../components/UrlCard';
import CreateModal from '../components/CreateModal';
import { FiLink } from 'react-icons/fi';
import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

// Type definition for URL data from backend
interface UrlType {
    url_id: number;
    user_id: string;
    original_url: string;
    short_code: string;
    created_at: string;
    expires_at: string | null;
    click_count: string; // Comes as string from PostgreSQL BIGINT
    is_active: boolean;
}

const Dashboard = () => {
    // Local state for URL list and fetching
    const [urls, setUrls] = useState<UrlType[]>([]);
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalLoading, setIsModalLoading] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
    const [editingUrlId, setEditingUrlId] = useState<number | null>(null);
    const [modalInitialValue, setModalInitialValue] = useState('');

    /**
     * Fetch all URLs for the current user
     */
    const fetchUrls = useCallback(async () => {
        setIsFetching(true);
        setError(null);
        try {
            const response = await api.get('/url/');
            const { urls: urlData } = response.data;
            setUrls(urlData || []);
        } catch (err: any) {
            console.error('Error fetching URLs:', err);
            setError(err.response?.data?.message || 'Failed to fetch URLs');
        } finally {
            setIsFetching(false);
        }
    }, []);

    // Fetch URLs on component mount
    useEffect(() => {
        fetchUrls();
    }, [fetchUrls]);

    /**
     * Open modal for creating a new URL
     */
    const handleOpenCreateModal = () => {
        setModalMode('create');
        setModalInitialValue('');
        setEditingUrlId(null);
        setIsModalOpen(true);
    };

    /**
     * Open modal for editing an existing URL
     */
    const handleOpenEditModal = (id: number, currentLongUrl: string) => {
        setModalMode('edit');
        setModalInitialValue(currentLongUrl);
        setEditingUrlId(id);
        setIsModalOpen(true);
    };

    /**
     * Handle modal submission (Create or Update)
     */
    const handleModalSubmit = async (url: string) => {
        setIsModalLoading(true);
        try {
            if (modalMode === 'create') {
                await api.post('/url/create', { url });
                toast.success('Short URL created!');
            } else if (modalMode === 'edit' && editingUrlId) {
                await api.put(`/url/${editingUrlId}`, { url });
                toast.success('URL updated!');
            }
            
            // On success
            setIsModalOpen(false);
            fetchUrls();
        } catch (err: any) {
            const errorMsg = err.response?.data?.message || err.message;
            console.error('Modal submission error:', errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsModalLoading(false);
        }
    };

    /**
     * Delete a URL
     */
    const handleDeleteUrl = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this URL?')) return;

        try {
            await api.delete(`/url/${id}`);
            setUrls(urls.filter((url) => url.url_id !== id));
            toast.success('URL deleted');
        } catch (err: any) {
            console.error('Error deleting URL:', err);
            toast.error('Failed to delete URL');
            fetchUrls();
        }
    };

    /**
     * Toggle URL status
     */
    const activateUrl = async (id: number, currentStatus: boolean) => {
        const newStatus = !currentStatus;
        setUrls(urls.map((u) => u.url_id === id ? { ...u, is_active: newStatus } : u));
        
        try {
            await api.put(`/url/${id}/activate`, { isActive: newStatus });
            toast.success(newStatus ? 'URL activated' : 'URL deactivated');
        } catch (err) {
            console.error('Error toggling status:', err);
            toast.error('Failed to update status');
            fetchUrls();
        }
    };

    /**
     * Copy to clipboard
     */
    const copyUrl = (url: string) => {
        navigator.clipboard.writeText(url);
        toast.success('Copied to clipboard!');
    };

    const shortUrlBase = import.meta.env.VITE_SHORT_URL_BASE || 'http://localhost:3000';

    return (
        <main className="px-4 py-8 max-w-7xl mx-auto">
            {/* Modal - Rendered locally in Dashboard now */}
            <CreateModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleModalSubmit}
                isLoading={isModalLoading}
                initialValue={modalInitialValue}
                title={modalMode === 'create' ? 'Create Short URL' : 'Edit URL'}
                buttonText={modalMode === 'create' ? 'Create Short URL' : 'Update URL'}
            />

            <section className="max-w-4xl mx-auto mt-8 p-6 sm:p-8 bg-gradient-to-r from-blue-400 to-purple-50 text-white rounded-2xl shadow-xl flex flex-col items-center justify-center gap-6">
                <FiLink className="text-6xl" />
                <h1 className="text-3xl font-bold text-center">Create Short URL</h1>
                <Button
                    variant="contained"
                    size="large"
                    className="bg-white text-blue-600 hover:bg-gray-100 shadow-lg"
                    onClick={handleOpenCreateModal}
                >
                    Create New URL
                </Button>
            </section>

            <section className="mt-10">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">Your Shortened URLs</h2>
                
                {isFetching && (
                    <div className="flex justify-center items-center py-12">
                        <CircularProgress />
                        <span className="ml-3 text-gray-600">Loading...</span>
                    </div>
                )}
                
                {error && !isFetching && (
                    <div className="text-center py-8">
                        <p className="text-red-600 mb-4">{error}</p>
                        <Button variant="outlined" onClick={fetchUrls}>Try Again</Button>
                    </div>
                )}
                
                {!isFetching && !error && (
                    <div className="grid grid-cols-1 gap-6">
                        {urls.length > 0 ? (
                            urls.map((url) => (
                                <UrlCard
                                    key={url.url_id}
                                    urlId={url.url_id}
                                    shortCode={url.short_code}
                                    shortUrl={`${shortUrlBase}/${url.short_code}`}
                                    longUrl={url.original_url}
                                    clicks={parseInt(url.click_count, 10)}
                                    createdAt={url.created_at}
                                    isActive={url.is_active}
                                    activateUrl={activateUrl}
                                    copyUrl={copyUrl}
                                    deleteUrl={handleDeleteUrl}
                                    editUrl={handleOpenEditModal}
                                />
                            ))
                        ) : (
                            <div className="text-center py-12 bg-gray-50 rounded-xl">
                                <FiLink className="text-4xl mx-auto mb-4 text-gray-400" />
                                <p className="text-gray-500 text-lg">No URLs yet. Create your first one!</p>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </main>
    );
};

export default Dashboard;
