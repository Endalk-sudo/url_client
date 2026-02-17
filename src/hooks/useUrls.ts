/**
 * useUrls.ts
 * 
 * React Query hooks for URL management.
 * Provides server state management with caching, refetching, and mutations.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import toast from 'react-hot-toast';

// Type definition for URL data
export interface UrlType {
    url_id: number;
    user_id: string;
    original_url: string;
    short_code: string;
    created_at: string;
    expires_at: string | null;
    click_count: string;
    is_active: boolean;
}

// Pagination metadata type
interface PaginationMeta {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    limit: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

// Query keys for cache management
const URL_KEYS = {
    all: ['urls'] as const,
    list: (page: number, limit: number) => [...URL_KEYS.all, 'list', page, limit] as const,
    detail: (id: number) => [...URL_KEYS.all, 'detail', id] as const,
};

/**
 * Fetch URLs with pagination
 */
const fetchUrls = async (page: number = 1, limit: number = 20) => {
    const response = await api.get(`/url/?page=${page}&limit=${limit}`);
    return {
        urls: response.data.urls as UrlType[],
        pagination: response.data.pagination as PaginationMeta,
    };
};

/**
 * Create a new short URL
 */
const createUrl = async (url: string) => {
    const response = await api.post('/url/create', { url });
    return response.data;
};

/**
 * Update an existing URL
 */
const updateUrl = async ({ id, url }: { id: number; url: string }) => {
    const response = await api.put(`/url/${id}`, { url });
    return response.data;
};

/**
 * Delete a URL
 */
const deleteUrl = async (id: number) => {
    const response = await api.delete(`/url/${id}`);
    return response.data;
};

/**
 * Toggle URL active status
 */
const toggleUrlStatus = async ({ id, isActive }: { id: number; isActive: boolean }) => {
    const response = await api.put(`/url/${id}/activate`, { isActive });
    return response.data;
};

/**
 * Hook to fetch paginated URLs
 */
export const useUrls = (page: number = 1, limit: number = 20) => {
    return useQuery({
        queryKey: URL_KEYS.list(page, limit),
        queryFn: () => fetchUrls(page, limit),
        staleTime: 30 * 1000, // Data is fresh for 30 seconds
        refetchOnWindowFocus: true,
    });
};

/**
 * Hook to create a new URL
 */
export const useCreateUrl = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createUrl,
        onSuccess: () => {
            toast.success('Short URL created successfully!');
            // Invalidate and refetch URLs list
            queryClient.invalidateQueries({ queryKey: URL_KEYS.all });
        },
        onError: (error: { response?: { data?: { message?: string } }; message?: string }) => {
            const message = error.response?.data?.message || error.message || 'Failed to create URL';
            toast.error(message);
        },
    });
};

/**
 * Hook to update an existing URL
 */
export const useUpdateUrl = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateUrl,
        onSuccess: () => {
            toast.success('URL updated successfully!');
            queryClient.invalidateQueries({ queryKey: URL_KEYS.all });
        },
        onError: (error: { response?: { data?: { message?: string } }; message?: string }) => {
            const message = error.response?.data?.message || error.message || 'Failed to update URL';
            toast.error(message);
        },
    });
};

/**
 * Hook to delete a URL
 */
export const useDeleteUrl = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteUrl,
        onSuccess: () => {
            toast.success('URL deleted successfully!');
            queryClient.invalidateQueries({ queryKey: URL_KEYS.all });
        },
        onError: (error: { response?: { data?: { message?: string } }; message?: string }) => {
            const message = error.response?.data?.message || error.message || 'Failed to delete URL';
            toast.error(message);
        },
    });
};

/**
 * Hook to toggle URL status with optimistic update
 */
export const useToggleUrlStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: toggleUrlStatus,
        onMutate: async ({ id, isActive }) => {
            // Cancel any outgoing refetches
            await queryClient.cancelQueries({ queryKey: URL_KEYS.all });

            // Snapshot the previous value
            const previousData = queryClient.getQueryData<{ urls: UrlType[] }>(URL_KEYS.all);

            // Optimistically update to the new value
            if (previousData) {
                queryClient.setQueryData(URL_KEYS.all, {
                    ...previousData,
                    urls: previousData.urls.map((url) =>
                        url.url_id === id ? { ...url, is_active: isActive } : url
                    ),
                });
            }

            return { previousData };
        },
        onSuccess: (_, { isActive }) => {
            toast.success(isActive ? 'URL activated' : 'URL deactivated');
        },
        onError: (error: { response?: { data?: { message?: string } }; message?: string }, _, context) => {
            // Rollback on error
            if (context?.previousData) {
                queryClient.setQueryData(URL_KEYS.all, context.previousData);
            }
            const message = error.response?.data?.message || error.message || 'Failed to update status';
            toast.error(message);
        },
        onSettled: () => {
            // Always refetch after error or success
            queryClient.invalidateQueries({ queryKey: URL_KEYS.all });
        },
    });
};
