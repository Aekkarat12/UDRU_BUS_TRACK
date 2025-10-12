import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App'; // <-- FIX: Removed .jsx extension for resolver
import { AuthProvider } from './context/AuthContext'; // <-- FIX: Removed .jsx extension for resolver
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* ครอบ App ด้วย BrowserRouter เพื่อเปิดใช้งาน Router */}
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);

