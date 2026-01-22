import React, { createContext, useState, useContext } from 'react';

interface ContextProps {
    children: React.ReactNode;
}

interface ModalObject {
    isModalOpen: boolean;
    setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    isCreate: boolean;
    setIsCreate: React.Dispatch<React.SetStateAction<boolean>>;
    modalInput: string;
    setModalInput: React.Dispatch<React.SetStateAction<string>>;
}

const ModalContext = createContext<ModalObject | undefined>(undefined);

export const useModal = (): ModalObject => {
    const context = useContext(ModalContext);
    if (!context) {
        throw new Error('useModal must be used within a ModalProvider');
    }
    return context;
};

const ModalProvider = ({ children }: ContextProps) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCreate, setIsCreate] = useState(false);
    const [modalInput, setModalInput] = useState('');

    return (
        <ModalContext.Provider
            value={{ isModalOpen, setIsModalOpen, isCreate, setIsCreate, modalInput, setModalInput }}
        >
            {children}
        </ModalContext.Provider>
    );
};

export default ModalProvider;
