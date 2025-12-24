import React, { useState } from 'react';
import Toggle from '../Toggle/Toggle';
import './Render.css';

const Render = () => {
  const [thuCong, setThuCong] = useState(true);
  const [dungAI, setDungAI] = useState(false);

  return (
    <div className="render-section">
      <h2 className="section-title">Render</h2>
      
      <div className="section-content">
        <div className="toggle-group">
          <Toggle 
            label="Thủ công"
            checked={thuCong}
            onChange={setThuCong}
          />
          <Toggle 
            label="Dùng AI"
            checked={dungAI}
            onChange={setDungAI}
          />
        </div>
      </div>
    </div>
  );
};

export default Render;