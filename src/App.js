import React from 'react';
import Download from './components/Download/Download';
import Render from './components/Render/Render';
import Upload from './components/Upload/Upload';
import './App.css';

function App() {
  return (
    <div className="app-container">
      {/* <div className="sparkle-icon">✨</div> */}
      <Download />
      <Render />
      <Upload />
    </div>
  );
}

export default App;