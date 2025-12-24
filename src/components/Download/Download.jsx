import React, { useState, useRef, useEffect } from 'react';
import Toggle from '../Toggle/Toggle';
import {
  loginToOneDrive,
  logoutFromOneDrive,
  isLoggedIn,
  getCurrentAccount,
  getOneDriveFolders,
  createOneDriveFolder,
  uploadFileToOneDrive,
} from '../../services/onedriveService';
import './Download.css';

const Download = () => {
  // State cho nguồn (YouTube, TikTok, Facebook)
  const [nguon, setNguon] = useState('youtube');
  const [showDropdown, setShowDropdown] = useState(false);

  // Toggle theo dõi kênh
  const [theoDoi, setTheoDoi] = useState(true);

  // Danh sách items (có thể thay bằng dữ liệu thực tế sau)
  const [danhSach, setDanhSach] = useState([
    'Item ',
    // 'Item 2',
    // 'Item 3',
    // 'Item 4'
  ]);

  // State cho lưu trữ (Local, OneDrive, Google Drive)
  const [luuTru, setLuuTru] = useState('local');
  const [showStorageDropdown, setShowStorageDropdown] = useState(false);
  const [storagePath, setStoragePath] = useState('');

  // State cho thư mục (nếu cần riêng biệt)
  const [thuMuc, setThuMuc] = useState('');

  // State cho OneDrive
  const [isOneDriveConnected, setIsOneDriveConnected] = useState(false);
  const [oneDriveAccount, setOneDriveAccount] = useState(null);
  const [oneDriveFolders, setOneDriveFolders] = useState([]);
  const [oneDriveFiles, setOneDriveFiles] = useState([]);
  const [isLoadingOneDrive, setIsLoadingOneDrive] = useState(false);
  const [oneDriveMessage, setOneDriveMessage] = useState('');
  const [showFolderDropdown, setShowFolderDropdown] = useState(false);
  const [folderDropdownDirection, setFolderDropdownDirection] = useState('down');

  // Ref để đóng dropdown khi click ngoài
  const dropdownRef = useRef(null);
  const storageDropdownRef = useRef(null);
  const folderDropdownRef = useRef(null);

  // Options cho nguồn tải
  const nguonOptions = [
    {
      value: 'youtube',
      label: 'YouTube',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
        </svg>
      )
    },
    {
      value: 'tiktok',
      label: 'TikTok',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
        </svg>
      )
    },
    {
      value: 'facebook',
      label: 'Facebook',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      )
    }
  ];

  // Options cho lưu trữ
  const storageOptions = [
    {
      value: 'local',
      label: 'Local Storage',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
        </svg>
      )
    },
    {
      value: 'onedrive',
      label: 'OneDrive',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.8 11.3c-.7-1.5-2.2-2.5-3.9-2.5-1.8 0-3.4 1.1-4 2.7-1.6.3-2.9 1.7-2.9 3.5 0 2 1.6 3.5 3.5 3.5h10c1.9 0 3.5-1.6 3.5-3.5 0-1.7-1.2-3.1-2.8-3.4-.3-1.4-1.5-2.4-3-2.4-.5 0-1 .1-1.4.3z"/>
        </svg>
      )
    },
    {
      value: 'googledrive',
      label: 'Google Drive',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.01 1.485L6.698 11.04l5.312 9.557L23.322 11.04 12.01 1.485zM3.934 12.857L.622 18.47l5.312 3.058 3.312-5.613-5.312-3.058zm8.076 0l-3.312 5.613 10.624.001-3.312-5.614H12.01z" fill="#4285F4"/>
          <path d="M12.01 1.485L6.698 11.04h10.624L12.01 1.485z" fill="#34A853"/>
          <path d="M3.934 12.857l5.312 3.058 3.312-5.613-5.312-3.058-3.312 5.613z" fill="#FBBC04"/>
          <path d="M12.01 12.857l5.312 3.058 3.312-5.613-5.312-3.058-3.312 5.613z" fill="#EA4335"/>
        </svg>
      )
    }
  ];

  const selectedNguon = nguonOptions.find(opt => opt.value === nguon) || nguonOptions[0];
  const selectedStorage = storageOptions.find(opt => opt.value === luuTru) || storageOptions[0];

  // Kiểm tra trạng thái đăng nhập OneDrive khi component mount
  useEffect(() => {
    checkOneDriveStatus();
  }, []);

  // Kiểm tra trạng thái OneDrive khi chuyển sang OneDrive
  useEffect(() => {
    if (luuTru === 'onedrive') {
      checkOneDriveStatus();
    }
  }, [luuTru]);

  // Đóng dropdown khi click ngoài
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
      if (storageDropdownRef.current && !storageDropdownRef.current.contains(event.target)) {
        setShowStorageDropdown(false);
      }
      if (folderDropdownRef.current && !folderDropdownRef.current.contains(event.target)) {
        setShowFolderDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Kiểm tra trạng thái đăng nhập OneDrive
  const checkOneDriveStatus = () => {
    const loggedIn = isLoggedIn();
    setIsOneDriveConnected(loggedIn);
    if (loggedIn) {
      const account = getCurrentAccount();
      setOneDriveAccount(account);
      setStoragePath(account?.username || account?.name || 'Đã kết nối OneDrive');
      // Tự động load folders và files từ root khi đăng nhập
      loadOneDriveFolders('');
    } else {
      setOneDriveAccount(null);
      setStoragePath('');
      setOneDriveFolders([]);
      setOneDriveFiles([]);
    }
  };

  // Load danh sách thư mục và file từ OneDrive (từ root)
  const loadOneDriveFolders = async (path = '') => {
    setIsLoadingOneDrive(true);
    setOneDriveMessage('');
    try {
      const result = await getOneDriveFolders(path);
      if (result.success) {
        setOneDriveFolders(result.folders || []);
        setOneDriveFiles(result.files || []);
        setOneDriveMessage(`Đã tải ${result.folders?.length || 0} thư mục và ${result.files?.length || 0} file`);
      } else {
        setOneDriveMessage(result.message || 'Không thể tải danh sách thư mục');
      }
    } catch (error) {
      setOneDriveMessage('Lỗi khi tải danh sách thư mục: ' + error.message);
    } finally {
      setIsLoadingOneDrive(false);
    }
  };

  const handleSelectNguon = (value) => {
    setNguon(value);
    setShowDropdown(false);
  };

  const handleSelectStorage = (value) => {
    setLuuTru(value);
    setShowStorageDropdown(false);
  };

  const toggleFolderDropdown = () => {
    if (!showFolderDropdown) {
      if (folderDropdownRef.current) {
        const rect = folderDropdownRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const neededHeight = 200;
        const direction = spaceBelow < neededHeight ? 'up' : 'down';
        setFolderDropdownDirection(direction);
      }
    }
    setShowFolderDropdown(!showFolderDropdown);
  };

  const handleBrowseFolder = async () => {
    if (luuTru === 'local') {
      console.log('Browse local folder');
      // Logic mở file picker local
    } else if (luuTru === 'onedrive') {
      if (!isOneDriveConnected) {
        // Đăng nhập OneDrive
        setIsLoadingOneDrive(true);
        setOneDriveMessage('Đang kết nối...');
        try {
          const result = await loginToOneDrive();
          if (result.success) {
            setIsOneDriveConnected(true);
            setOneDriveAccount(result.account);
            setStoragePath(result.account?.username || result.account?.name || 'Đã kết nối OneDrive');
            setOneDriveMessage('Kết nối thành công!');
            // Tự động load tất cả folders và files từ root
            await loadOneDriveFolders('');
          } else {
            setOneDriveMessage(result.message || 'Đăng nhập thất bại');
          }
        } catch (error) {
          setOneDriveMessage('Lỗi đăng nhập: ' + error.message);
        } finally {
          setIsLoadingOneDrive(false);
        }
      } else {
        // Đã đăng nhập, load lại danh sách từ root
        await loadOneDriveFolders('');
      }
    } else if (luuTru === 'googledrive') {
      console.log('Connect to Google Drive');
      // Logic kết nối Google Drive
    }
  };

  // Xử lý đăng xuất OneDrive
  const handleOneDriveLogout = async () => {
    setIsLoadingOneDrive(true);
    try {
      const result = await logoutFromOneDrive();
      if (result.success) {
        setIsOneDriveConnected(false);
        setOneDriveAccount(null);
        setStoragePath('');
        setOneDriveFolders([]);
        setOneDriveFiles([]);
        setThuMuc('');
        setOneDriveMessage('Đã đăng xuất');
      } else {
        setOneDriveMessage('Lỗi đăng xuất: ' + result.error);
      }
    } catch (error) {
      setOneDriveMessage('Lỗi đăng xuất: ' + error.message);
    } finally {
      setIsLoadingOneDrive(false);
    }
  };

  // Upload file lên OneDrive (có thể gọi từ component khác)
  const handleUploadToOneDrive = async (file) => {
    if (!isOneDriveConnected) {
      setOneDriveMessage('Vui lòng đăng nhập OneDrive trước');
      return { success: false, message: 'Chưa đăng nhập OneDrive' };
    }

    setIsLoadingOneDrive(true);
    setOneDriveMessage('Đang upload...');
    try {
      const folderPath = thuMuc || storagePath || '';
      const result = await uploadFileToOneDrive(file, folderPath);
      if (result.success) {
        setOneDriveMessage('Upload thành công!');
        return result;
      } else {
        setOneDriveMessage(result.message || 'Upload thất bại');
        return result;
      }
    } catch (error) {
      setOneDriveMessage('Lỗi upload: ' + error.message);
      return { success: false, error: error.message };
    } finally {
      setIsLoadingOneDrive(false);
    }
  };

  return (
    <div className="download-section">
      <h2 className="section-title">Download</h2>

      <div className="section-content">
        {/* Nguồn và Toggle theo dõi */}
        <div className="form-row">
          <label className="form-label">Nguồn</label>
          <div className="dropdown-wrapper" ref={dropdownRef}>
            <button
              className="dropdown-button"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <span className="dropdown-icon">{selectedNguon.icon}</span>
              <span className="dropdown-text">{selectedNguon.label}</span>
              <span className={`dropdown-arrow ${showDropdown ? 'open' : ''}`}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </span>
            </button>
            {showDropdown && (
              <div className="dropdown-menu">
                {nguonOptions.map((option) => (
                  <div
                    key={option.value}
                    className={`dropdown-item ${nguon === option.value ? 'active' : ''}`}
                    onClick={() => handleSelectNguon(option.value)}
                  >
                    <span className="dropdown-item-icon">{option.icon}</span>
                    <span>{option.label}</span>
                    {nguon === option.value && (
                      <span className="check-mark">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          <Toggle
            label="Theo dõi kênh"
            checked={theoDoi}
            onChange={setTheoDoi}
          />
        </div>

        {/* Danh sách */}
        <div className="form-row">
          <label className="form-label">Danh sách</label>
          <div className="list-box">
            {danhSach.map((item, index) => (
              <div key={index} className="list-item">
                <span className="list-bullet">●</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Lưu trữ */}
        <div className="form-row">
          <label className="form-label">Lưu trữ</label>
          <div className="storage-container">
            <div className="dropdown-wrapper" ref={storageDropdownRef}>
              <button
                className="dropdown-button"
                onClick={() => setShowStorageDropdown(!showStorageDropdown)}
              >
                <span className="dropdown-icon">{selectedStorage.icon}</span>
                <span className="dropdown-text">{selectedStorage.label}</span>
                <span className={`dropdown-arrow ${showStorageDropdown ? 'open' : ''}`}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </span>
              </button>
              {showStorageDropdown && (
                <div className="dropdown-menu">
                  {storageOptions.map((option) => (
                    <div
                      key={option.value}
                      className={`dropdown-item ${luuTru === option.value ? 'active' : ''}`}
                      onClick={() => handleSelectStorage(option.value)}
                    >
                      <span className="dropdown-item-icon">{option.icon}</span>
                      <span>{option.label}</span>
                      {luuTru === option.value && (
                        <span className="check-mark">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="input-with-icon">
              <input
                type="text"
                className="form-input"
                value={storagePath}
                onChange={(e) => setStoragePath(e.target.value)}
                placeholder={
                  luuTru === 'local' ? 'Chọn thư mục...' :
                  luuTru === 'onedrive' ? (isOneDriveConnected ? 'Đã kết nối OneDrive' : 'Kết nối OneDrive...') :
                  'Kết nối Google Drive...'
                }
                disabled={luuTru === 'onedrive' && isOneDriveConnected}
              />
              {luuTru === 'onedrive' && isOneDriveConnected ? (
                <button 
                  className="icon-btn" 
                  onClick={handleOneDriveLogout} 
                  title="Đăng xuất OneDrive"
                  disabled={isLoadingOneDrive}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                </button>
              ) : (
                <button 
                  className="icon-btn" 
                  onClick={handleBrowseFolder} 
                  title={luuTru === 'onedrive' ? 'Kết nối OneDrive' : 'Chọn vị trí lưu trữ'}
                  disabled={isLoadingOneDrive}
                >
                  {isLoadingOneDrive ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="spinning">
                      <circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="32">
                        <animate attributeName="stroke-dasharray" dur="2s" values="0 32;16 16;0 32;0 32" repeatCount="indefinite"/>
                        <animate attributeName="stroke-dashoffset" dur="2s" values="0;-16;-32;-32" repeatCount="indefinite"/>
                      </circle>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                    </svg>
                  )}
                </button>
              )}
            </div>
            {luuTru === 'onedrive' && oneDriveMessage && (
              <div className={`onedrive-message ${oneDriveMessage.includes('thành công') || oneDriveMessage.includes('Đã') ? 'success' : 'error'}`}>
                {oneDriveMessage}
              </div>
            )}
          </div>
        </div>

        {/* Thư mục */}
        <div className="form-row">
          <label className="form-label">Thư mục</label>
          {luuTru === 'onedrive' && isOneDriveConnected ? (
            <div className="dropdown-wrapper folder-dropdown-wrapper" ref={folderDropdownRef}>
              <div className="input-with-icon">
                <input
                  type="text"
                  className="form-input"
                  value={thuMuc}
                  onClick={toggleFolderDropdown}
                  readOnly
                  placeholder="Chọn thư mục hoặc file từ OneDrive..."
                />
                <button 
                  className="icon-btn" 
                  onClick={toggleFolderDropdown}
                  title="Chọn thư mục/file từ OneDrive"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              </div>
              {showFolderDropdown && (
                <div 
                    className={`dropdown-menu onedrive-items-menu ${folderDropdownDirection === 'up' ? 'dropdown-upward' : ''}`}
                    style={{ 
                      zIndex: 2147483647,
                      position: 'fixed',
                      top: folderDropdownDirection === 'down' 
                        ? `${(folderDropdownRef.current?.getBoundingClientRect().bottom || 0) + 8}px`
                        : undefined,
                      bottom: folderDropdownDirection === 'up'
                        ? `${(window.innerHeight - (folderDropdownRef.current?.getBoundingClientRect().top || 0)) + 8}px`
                        : undefined,
                      left: `${(folderDropdownRef.current?.getBoundingClientRect().left || 0)}px`,
                      right: 'auto',
                      width: `${(folderDropdownRef.current?.getBoundingClientRect().width || 280)}px`,
                      minWidth: '300px',
                      maxWidth: '600px'
                    }} 
                  >
                  {/* Danh sách thư mục */}
                  {oneDriveFolders.length > 0 && (
                    <div className="folder-section">
                      <div className="dropdown-menu-header">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                        </svg>
                        Thư mục ({oneDriveFolders.length})
                      </div>
                      {oneDriveFolders.map((folder) => (
                        <div
                          key={folder.id}
                          className="dropdown-item"
                          onClick={(e) => {
                            e.stopPropagation();
                            setThuMuc(folder.name);
                            setShowFolderDropdown(false);
                          }}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                          </svg>
                          <span title={folder.name}>{folder.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Danh sách file */}
                  {oneDriveFiles.length > 0 && (
                    <div className="file-section">
                      <div className="dropdown-menu-header">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                          <polyline points="13 2 13 9 20 9"/>
                        </svg>
                        File ({oneDriveFiles.length})
                      </div>
                      {oneDriveFiles.map((file) => (
                        <div
                          key={file.id}
                          className="dropdown-item"
                          onClick={(e) => {
                            e.stopPropagation();
                            setThuMuc(file.name);
                            setShowFolderDropdown(false);
                          }}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
                            <polyline points="13 2 13 9 20 9"/>
                          </svg>
                          <span title={file.name}>{file.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {oneDriveFolders.length === 0 && oneDriveFiles.length === 0 && (
                    <div className="dropdown-item empty-state">
                      Không có thư mục hoặc file nào
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="input-with-icon">
              <input
                type="text"
                className="form-input"
                value={thuMuc}
                onChange={(e) => setThuMuc(e.target.value)}
                placeholder={luuTru === 'onedrive' ? 'Vui lòng đăng nhập OneDrive trước' : 'Nhập tên thư mục...'}
                disabled={luuTru === 'onedrive' && !isOneDriveConnected}
              />
              <button 
                className="icon-btn" 
                title="Chọn thư mục"
                disabled={luuTru === 'onedrive' && !isOneDriveConnected}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Download;