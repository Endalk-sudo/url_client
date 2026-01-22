import { createRoot } from 'react-dom/client';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import ModalProvider from './contexts/ModalProvider.tsx';

createRoot(document.getElementById('root')!).render(
    <ModalProvider>
        <BrowserRouter>
            <App />
        </BrowserRouter>
        ,
    </ModalProvider>,
);
