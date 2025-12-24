import React, { useState } from 'react';
import './Upload.css';

const Upload = () => {
  const [kenh1, setKenh1] = useState('');
  const [kenh2, setKenh2] = useState('');

  const handleThuCong = () => {
    console.log('Thủ công clicked');
    // Xử lý logic thủ công
  };

  const handleTuDong = () => {
    console.log('Tự động clicked');
    // Xử lý logic tự động
  };

  return (
    <div className="upload-section">
      <h2 className="section-title">Upload</h2>
      
      <div className="section-content">
        <div className="form-group">
          <label className="form-label">Kênh 1</label>
          <input 
            type="text"
            className="form-input"
            value={kenh1}
            onChange={(e) => setKenh1(e.target.value)}
            placeholder="Nhập kênh 1"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Kênh 2</label>
          <input 
            type="text"
            className="form-input"
            value={kenh2}
            onChange={(e) => setKenh2(e.target.value)}
            placeholder="Nhập kênh 2"
          />
        </div>

        <div className="button-group">
          <button 
            className="action-btn primary"
            onClick={handleThuCong}
          >
            Thủ công
          </button>
          <button 
            className="action-btn secondary"
            onClick={handleTuDong}
          >
            Tự động
          </button>
        </div>
      </div>
    </div>
  );
};

export default Upload;