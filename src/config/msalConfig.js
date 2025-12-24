import { PublicClientApplication } from '@azure/msal-browser';

// Cấu hình MSAL cho OneDrive
// Bạn cần thay thế các giá trị này bằng thông tin từ Azure App Registration của bạn
export const msalConfig = {
  auth: {
    clientId: process.env.REACT_APP_AZURE_CLIENT_ID || 'a7077861-6229-4ba3-86e3-d3e44af9c7da', // Application (client) ID từ Azure Portal
    authority: 'https://login.microsoftonline.com/common', // Hoặc 'https://login.microsoftonline.com/{tenant-id}' cho single tenant
    redirectUri: window.location.origin, // URL redirect sau khi đăng nhập
  },
  cache: {
    cacheLocation: 'sessionStorage', // Lưu token trong sessionStorage
    storeAuthStateInCookie: false, // Không lưu trong cookie
  },
};

// Phạm vi quyền cần thiết để truy cập OneDrive
export const graphScopes = [
  'Files.ReadWrite.All', // Đọc và ghi file
  'User.Read', // Đọc thông tin user
  'offline_access', // Refresh token
];

// Tạo instance MSAL
export const msalInstance = new PublicClientApplication(msalConfig);

// Khởi tạo MSAL và xử lý redirect response
export const initializeMsal = async () => {
  await msalInstance.initialize();
  
  // Xử lý redirect response nếu có (khi quay lại từ Azure login page)
  const accounts = msalInstance.getAllAccounts();
  if (accounts.length === 0) {
    const response = await msalInstance.handleRedirectPromise();
    if (response) {
      console.log('Redirect response handled:', response.account?.username);
    }
  }
  
  return msalInstance;
};

