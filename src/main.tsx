import { createRoot } from 'react-dom/client';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import ModalProvider from './contexts/ModalProvider.tsx';
import AuthProvider from './contexts/AuthProvider.tsx';

createRoot(document.getElementById('root')!).render(
    <AuthProvider>
        <ModalProvider>
            <BrowserRouter>
                <App />
            </BrowserRouter>
        </ModalProvider>
    </AuthProvider>,
);
