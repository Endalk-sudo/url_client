/**
 * UrlCard.tsx
 * 
 * Card component for displaying individual shortened URL entries.
 * Shows short URL, original URL, click count, and action buttons.
 * 
 * Features:
 * - Expandable details on hover
 * - Copy to clipboard functionality
 * - Edit/Delete actions
 * - Activate/Deactivate toggle
 * - Visual indicator for inactive URLs
 */

import Button from '@mui/material/Button';
import { useState } from 'react';
import { FiCopy, FiEdit3, FiTrash2, FiPower, FiCheck, FiExternalLink } from 'react-icons/fi';

// Props type definition
interface UrlPropsType {
    urlId: number;              // Database ID for API operations
    shortCode: string;          // The short code (e.g., "abc123")
    shortUrl: string;           // Full short URL (e.g., "http://localhost:3000/abc123")
    longUrl: string;            // Original URL
    clicks: number;             // Click count
    createdAt: string;          // Creation timestamp
    isActive: boolean;          // Whether URL is active
    activateUrl: (id: number, currentStatus: boolean) => void;
    copyUrl: (url: string) => void;
    deleteUrl: (id: number) => void;
    editUrl: (id: number, currentUrl: string) => void;
}

const UrlCard = ({
    urlId,
    shortCode,
    shortUrl,
    longUrl,
    clicks,
    createdAt,
    isActive,
    activateUrl,
    copyUrl,
    deleteUrl,
    editUrl,
}: UrlPropsType) => {
    // Expansion state for showing details
    const [isOpen, setIsOpen] = useState(false);
    
    // Copy button state
    const [copied, setCopied] = useState(false);

    /**
     * Handle copy button click
     * Copies short URL to clipboard and shows feedback
     */
    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        copyUrl(text);
        
        // Reset copied state after 2 seconds
        setTimeout(() => setCopied(false), 2000);
    };

    /**
     * Format date for display
     */
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <div
            className={`p-5 rounded-2xl shadow cursor-pointer transition-all duration-500 ease-in-out bg-white border-l-4 ${
                isActive ? 'border-green-500' : 'border-gray-300'
            }`}
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
        >
            {/* Header Row: Short URL + Action Buttons */}
            <div className="flex justify-between items-start gap-4">
                {/* Short URL Display */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <h2 className="sm:text-2xl font-bold truncate text-blue-600">
                            {shortUrl}
                        </h2>
                        {/* External link icon */}
                        <a 
                            href={shortUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <FiExternalLink />
                        </a>
                    </div>
                    
                    {/* Original URL (truncated) */}
                    <p className="text-sm text-gray-400 truncate mt-1">
                        {longUrl}
                    </p>
                    
                    {/* Inactive indicator */}
                    {!isActive && (
                        <span className="inline-block mt-2 px-2 py-1 text-xs bg-gray-200 text-gray-600 rounded">
                            Inactive
                        </span>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-1.5 flex-shrink-0">
                    {/* Copy Button */}
                    <Button 
                        variant="outlined" 
                        size="small" 
                        onClick={(e) => {
                            e.stopPropagation();
                            handleCopy(shortUrl);
                        }}
                        color={copied ? 'success' : 'primary'}
                    >
                        {copied ? <FiCheck /> : <FiCopy />}
                    </Button>
                    
                    {/* Edit Button */}
                    <Button 
                        variant="outlined" 
                        size="small" 
                        onClick={(e) => {
                            e.stopPropagation();
                            editUrl(urlId, longUrl);
                        }}
                    >
                        <FiEdit3 />
                    </Button>
                    
                    {/* Delete Button */}
                    <Button 
                        variant="outlined" 
                        color="error" 
                        size="small" 
                        onClick={(e) => {
                            e.stopPropagation();
                            deleteUrl(urlId);
                        }}
                    >
                        <FiTrash2 />
                    </Button>
                </div>
            </div>

            {/* Expandable Details Section */}
            <div
                className={`transition-all duration-500 ease-in-out overflow-hidden ${
                    isOpen ? 'max-h-40 opacity-100 mt-4' : 'max-h-0 opacity-0'
                }`}
            >
                <hr className="mb-4 border-gray-200" />
                
                {/* Stats Row */}
                <div className="flex justify-between items-center">
                    {/* Click Count */}
                    <div>
                        <h3 className="text-2xl font-semibold text-blue-400">
                            {clicks.toLocaleString()}
                        </h3>
                        <p className="text-sm text-gray-500">Total Clicks</p>
                    </div>

                    {/* Activate/Deactivate Button */}
                    <Button
                        variant="contained"
                        color={isActive ? 'error' : 'success'}
                        startIcon={<FiPower />}
                        onClick={(e) => {
                            e.stopPropagation();
                            activateUrl(urlId, isActive);
                        }}
                    >
                        {isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                </div>

                {/* Creation Date */}
                <p className="text-sm text-gray-500 font-medium mt-3">
                    Created: {formatDate(createdAt)}
                </p>
            </div>
        </div>
    );
};

export default UrlCard;
