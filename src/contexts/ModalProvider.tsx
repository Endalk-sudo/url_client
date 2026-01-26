/**
 * ModalProvider.tsx
 * 
 * Context provider for managing modal state across the application.
 * Handles both "Create URL" and "Edit URL" modal modes.
 * 
 * State managed:
 * - isModalOpen: Controls modal visibility
 * - isCreate/isEdit: Determines modal mode
 * - modalInput: The URL input value
 * - isClicked/isEditClicked: Triggers for form submission
 * - isLoading: Loading state during API calls
 * - editUrlId/currentUrlData: Data for edit mode
 */

import React, { createContext, useState, useContext } from 'react';

// Props type for provider component
interface ContextProps {
    children: React.ReactNode;
}

// URL data structure for editing
export interface UrlDataType {
    url_id: number;
    original_url: string;
    short_code: string;
}

// Complete modal context interface
interface ModalObject {
    // Modal visibility
    isModalOpen: boolean;
    setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    
    // Modal mode flags
    isCreate: boolean;
    setIsCreate: React.Dispatch<React.SetStateAction<boolean>>;
    isEdit: boolean;
    setIsEdit: React.Dispatch<React.SetStateAction<boolean>>;
    
    // Form input state
    modalInput: string;
    setModalInput: React.Dispatch<React.SetStateAction<string>>;
    
    // Submission triggers (used by Dashboard useEffects)
    isClicked: boolean;
    setIsClicked: React.Dispatch<React.SetStateAction<boolean>>;
    isEditClicked: boolean;
    setIsEditClicked: React.Dispatch<React.SetStateAction<boolean>>;
    
    // Loading state for API calls
    isLoading: boolean;
    setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
    
    // Edit mode data
    editUrlId: string | null;
    setEditUrlId: React.Dispatch<React.SetStateAction<string | null>>;
    currentUrlData: UrlDataType | null;
    setCurrentUrlData: React.Dispatch<React.SetStateAction<UrlDataType | null>>;
}

// Create context with undefined default
const ModalContext = createContext<ModalObject | undefined>(undefined);

/**
 * Custom hook to access modal context
 * @throws Error if used outside of ModalProvider
 */
export const useModal = (): ModalObject => {
    const context = useContext(ModalContext);
    if (!context) {
        throw new Error('useModal must be used within a ModalProvider');
    }
    return context;
};

/**
 * Modal Provider Component
 * Wraps the app and provides modal state to all children
 */
const ModalProvider = ({ children }: ContextProps) => {
    // Modal visibility state
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Mode flags - determines if modal is for creating or editing
    const [isCreate, setIsCreate] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    
    // Form input value
    const [modalInput, setModalInput] = useState('');
    
    // Submission triggers - when set to true, Dashboard useEffects fire API calls
    const [isClicked, setIsClicked] = useState(false);
    const [isEditClicked, setIsEditClicked] = useState(false);
    
    // Loading state for button disabled/spinner
    const [isLoading, setIsLoading] = useState(false);
    
    // Edit mode specific data
    const [editUrlId, setEditUrlId] = useState<string | null>(null);
    const [currentUrlData, setCurrentUrlData] = useState<UrlDataType | null>(null);

    return (
        <ModalContext.Provider
            value={{
                // Modal visibility
                isModalOpen,
                setIsModalOpen,
                // Mode flags
                isCreate,
                setIsCreate,
                isEdit,
                setIsEdit,
                // Form state
                modalInput,
                setModalInput,
                // Submission triggers
                isClicked,
                setIsClicked,
                isEditClicked,
                setIsEditClicked,
                // Loading
                isLoading,
                setIsLoading,
                // Edit data
                editUrlId,
                setEditUrlId,
                currentUrlData,
                setCurrentUrlData,
            }}
        >
            {children}
        </ModalContext.Provider>
    );
};

export default ModalProvider;
