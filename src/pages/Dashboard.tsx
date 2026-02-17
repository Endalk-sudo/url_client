/**
 * Dashboard.tsx
 *
 * Main dashboard page for authenticated users.
 * Displays all shortened URLs and provides CRUD operations.
 *
 * Features:
 * - List all user's shortened URLs with pagination
 * - Create new short URLs (via modal)
 * - Edit existing URLs (via modal)
 * - Delete URLs with confirmation
 * - Activate/Deactivate URLs with optimistic updates
 * - Copy short URL to clipboard
 * - Click count tracking display
 */

import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Pagination from '@mui/material/Pagination';
import UrlCard from '../components/UrlCard';
import CreateModal from '../components/CreateModal';
import { FiLink } from 'react-icons/fi';
import { useState } from 'react';
import { useUrls, useCreateUrl, useUpdateUrl, useDeleteUrl, useToggleUrlStatus } from '../hooks/useUrls';
import toast from 'react-hot-toast';

const Dashboard = () => {
    // Pagination state
    const [page, setPage] = useState(1);
    const limit = 20;

    // React Query hooks
    const { data, isLoading, error, refetch } = useUrls(page, limit);
    const createUrlMutation = useCreateUrl();
    const updateUrlMutation = useUpdateUrl();
    const deleteUrlMutation = useDeleteUrl();
    const toggleStatusMutation = useToggleUrlStatus();

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
    const [editingUrlId, setEditingUrlId] = useState<number | null>(null);
    const [modalInitialValue, setModalInitialValue] = useState('');

    const urls = data?.urls || [];
    const pagination = data?.pagination;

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
        if (modalMode === 'create') {
            await createUrlMutation.mutateAsync(url);
        } else if (modalMode === 'edit' && editingUrlId) {
            await updateUrlMutation.mutateAsync({ id: editingUrlId, url });
        }
        setIsModalOpen(false);
    };

    /**
     * Delete a URL
     */
    const handleDeleteUrl = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this URL?')) return;
        await deleteUrlMutation.mutateAsync(id);
    };

    /**
     * Toggle URL status with optimistic update
     */
    const handleActivateUrl = async (id: number, currentStatus: boolean) => {
        const newStatus = !currentStatus;
        await toggleStatusMutation.mutateAsync({ id, isActive: newStatus });
    };

    /**
     * Copy to clipboard
     */
    const copyUrl = (url: string) => {
        navigator.clipboard.writeText(url);
        toast.success('Copied to clipboard!');
    };

    /**
     * Handle page change
     */
    const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
        setPage(value);
    };

    const shortUrlBase = import.meta.env.VITE_SHORT_URL_BASE || 'http://localhost:3000';
    const isModalLoading = createUrlMutation.isPending || updateUrlMutation.isPending;

    return (
        <main className="px-4 py-8 max-w-7xl mx-auto">
            {/* Modal */}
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

                {isLoading && (
                    <div className="flex justify-center items-center py-12">
                        <CircularProgress />
                        <span className="ml-3 text-gray-600">Loading...</span>
                    </div>
                )}

                {error && !isLoading && (
                    <div className="text-center py-8">
                        <p className="text-red-600 mb-4">{error.message || 'Failed to fetch URLs'}</p>
                        <Button variant="outlined" onClick={() => refetch()}>
                            Try Again
                        </Button>
                    </div>
                )}

                {!isLoading && !error && (
                    <>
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
                                        activateUrl={handleActivateUrl}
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

                        {/* Pagination */}
                        {pagination && pagination.totalPages > 1 && (
                            <div className="flex justify-center mt-8">
                                <Pagination
                                    count={pagination.totalPages}
                                    page={page}
                                    onChange={handlePageChange}
                                    color="primary"
                                    showFirstButton
                                    showLastButton
                                />
                            </div>
                        )}

                        {/* Results info */}
                        {pagination && (
                            <p className="text-center text-gray-500 mt-4 text-sm">
                                Showing {urls.length} of {pagination.totalCount} URLs
                            </p>
                        )}
                    </>
                )}
            </section>
        </main>
    );
};

export default Dashboard;
