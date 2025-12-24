import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './App.css';
import { initializeMsal } from './config/msalConfig';

// Khởi tạo MSAL khi app bắt đầu
initializeMsal()
  .then((msalInstance) => {
    console.log('MSAL initialized successfully');
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  })
  .catch((error) => {
    console.error('Lỗi khởi tạo MSAL:', error);
    // Vẫn render app ngay cả khi MSAL lỗi
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  });
