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
import { useModal } from '../contexts/ModalProvider';
import { FiLink } from 'react-icons/fi';
import { useEffect, useState, useCallback } from 'react';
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
    // Modal context for create/edit operations
    const { 
        setIsModalOpen, 
        setIsCreate, 
        setIsEdit, 
        setEditUrlId, 
        setCurrentUrlData,
        modalInput,
        setModalInput,
        isClicked,
        setIsClicked,
        setIsLoading,
        isEditClicked,
        setIsEditClicked,
        editUrlId, // Use context instead of localStorage
    } = useModal();
    
    // Local state for URL list and loading
    const [urls, setUrls] = useState<UrlType[]>([]);
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    /**
     * Fetch all URLs for the current user
     * Called on mount and after any CRUD operation
     */
    const fetchUrls = useCallback(async () => {
        setIsFetching(true);
        setError(null);
        try {
            // Note: Route is /url not /urls (matches backend)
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
     * CREATE URL Effect
     * Triggers when isClicked flag is set by CreateModal
     */
    useEffect(() => {
        if (isClicked && modalInput) {
            const createShortUrl = async () => {
                try {
                    const response = await api.post('/url/create', { url: modalInput });
                    console.log('URL created successfully:', response.data);
                    
                    // Close modal and reset state
                    setIsModalOpen(false);
                    setModalInput('');
                    setIsCreate(false);
                    
                    // Refresh URL list
                    fetchUrls();
                } catch (err: any) {
                    console.error('Error creating URL:', err.response?.data?.message || err.message);
                    // TODO: Show error toast to user
                } finally {
                    setIsLoading(false);
                    setIsClicked(false);
                }
            };
            createShortUrl();
        }
    }, [isClicked, modalInput, fetchUrls, setIsModalOpen, setModalInput, setIsCreate, setIsLoading, setIsClicked]);

    /**
     * UPDATE URL Effect
     * Triggers when isEditClicked flag is set by CreateModal
     * Uses editUrlId from context (not localStorage)
     */
    useEffect(() => {
        if (isEditClicked && modalInput && editUrlId) {
            const updateShortUrl = async () => {
                try {
                    const response = await api.put(`/url/${editUrlId}`, { url: modalInput });
                    console.log('URL updated successfully:', response.data);
                    
                    // Close modal and reset state
                    setIsModalOpen(false);
                    setModalInput('');
                    setIsEdit(false);
                    setEditUrlId(null);
                    setCurrentUrlData(null);
                    
                    // Refresh URL list
                    fetchUrls();
                } catch (err: any) {
                    console.error('Error updating URL:', err.response?.data?.message || err.message);
                    // TODO: Show error toast to user
                } finally {
                    setIsLoading(false);
                    setIsEditClicked(false);
                }
            };
            updateShortUrl();
        }
    }, [isEditClicked, modalInput, editUrlId, fetchUrls, setIsModalOpen, setModalInput, setIsEdit, setEditUrlId, setCurrentUrlData, setIsLoading, setIsEditClicked]);

    /**
     * Delete a URL with confirmation
     * Uses transaction on backend (deletes clicks first, then URL)
     */
    const handleDeleteUrl = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this URL? This action cannot be undone.')) {
            return;
        }

        try {
            await api.delete(`/url/${id}`);
            // Optimistic UI update - remove from list immediately
            setUrls(urls.filter((url) => url.url_id !== id));
        } catch (err: any) {
            console.error('Error deleting URL:', err);
            // Revert by refetching if delete failed
            fetchUrls();
        }
    };

    /**
     * Open edit modal with URL data pre-filled
     */
    const editUrl = (id: number, currentLongUrl: string) => {
        // Set modal to edit mode
        setIsEdit(true);
        setIsCreate(false);
        
        // Store URL data in context
        setEditUrlId(id.toString());
        setCurrentUrlData({ url_id: id, original_url: currentLongUrl, short_code: '' });
        
        // Pre-fill input with current URL
        setModalInput(currentLongUrl);
        
        // Open modal
        setIsModalOpen(true);
    };

    /**
     * Toggle URL active status
     * Inactive URLs will return 404 when accessed
     */
    const activateUrl = async (id: number, currentStatus: boolean) => {
        const newStatus = !currentStatus;
        
        // Optimistic update
        setUrls(urls.map((u) => 
            u.url_id === id ? { ...u, is_active: newStatus } : u
        ));
        
        try {
            await api.put(`/url/${id}/activate`, { isActive: newStatus });
        } catch (err) {
            console.error('Error toggling status:', err);
            // Revert optimistic update
            setUrls(urls.map((u) => 
                u.url_id === id ? { ...u, is_active: currentStatus } : u
            ));
        }
    };

    /**
     * Copy URL to clipboard
     * Navigator clipboard API for modern browsers
     */
    const copyUrl = (url: string) => {
        navigator.clipboard.writeText(url);
        console.log('Copied to clipboard:', url);
        // TODO: Show toast notification
    };

    /**
     * Open create modal
     */
    const handleOpenCreateModal = () => {
        setIsCreate(true);
        setIsEdit(false);
        setModalInput('');
        setEditUrlId(null);
        setCurrentUrlData(null);
        setIsModalOpen(true);
    };

    // Base URL for short links (from env or default)
    const shortUrlBase = import.meta.env.VITE_SHORT_URL_BASE || 'http://localhost:3000';

    return (
        <main className="px-4 py-8 max-w-7xl mx-auto">
            {/* Hero Section - Create URL CTA */}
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

            {/* URL List Section */}
            <section className="mt-10">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">Your Shortened URLs</h2>
                
                {/* Loading State */}
                {isFetching && (
                    <div className="flex justify-center items-center py-12">
                        <CircularProgress />
                        <span className="ml-3 text-gray-600">Loading your URLs...</span>
                    </div>
                )}
                
                {/* Error State */}
                {error && !isFetching && (
                    <div className="text-center py-8">
                        <p className="text-red-600 mb-4">{error}</p>
                        <Button variant="outlined" onClick={fetchUrls}>
                            Try Again
                        </Button>
                    </div>
                )}
                
                {/* URL Cards Grid */}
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
                                    editUrl={editUrl}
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
