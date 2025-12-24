import { Client } from '@microsoft/microsoft-graph-client';
import { msalInstance, graphScopes } from '../config/msalConfig';

/**
 * Lấy access token từ MSAL
 */
export const getAccessToken = async () => {
  try {
    // Đảm bảo MSAL đã được initialize
    if (!msalInstance.getConfiguration()) {
      await msalInstance.initialize();
    }

    const accounts = msalInstance.getAllAccounts();
    
    if (accounts.length === 0) {
      throw new Error('Chưa đăng nhập. Vui lòng đăng nhập trước.');
    }

    const account = accounts[0];
    
    try {
      const response = await msalInstance.acquireTokenSilent({
        scopes: graphScopes,
        account: account,
      });
      return response.accessToken;
    } catch (silentError) {
      // Nếu không thể lấy token im lặng, thử popup
      if (silentError.name === 'InteractionRequiredError' || silentError.errorCode === 'interaction_required') {
        try {
          const response = await msalInstance.acquireTokenPopup({
            scopes: graphScopes,
            account: account,
            prompt: 'select_account',
          });
          return response.accessToken;
        } catch (popupError) {
          // Nếu popup thất bại, thử redirect
          if (popupError.errorCode === 'user_cancelled' || popupError.errorCode === 'popup_window_error') {
            await msalInstance.acquireTokenRedirect({
              scopes: graphScopes,
              account: account,
            });
            throw new Error('Đang chuyển hướng đến trang đăng nhập...');
          }
          throw popupError;
        }
      }
      throw silentError;
    }
  } catch (error) {
    console.error('Get access token error:', error);
    throw error;
  }
};

/**
 * Tạo Graph Client với authentication
 */
export const getGraphClient = async () => {
  const accessToken = await getAccessToken();
  
  return Client.init({
    authProvider: (done) => {
      done(null, accessToken);
    },
  });
};

/**
 * Đăng nhập vào OneDrive
 */
export const loginToOneDrive = async () => {
  try {
    // Đảm bảo MSAL đã được initialize
    if (!msalInstance.getConfiguration()) {
      await msalInstance.initialize();
    }

    // Kiểm tra xem đã có account chưa
    const accounts = msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      // Đã đăng nhập, thử lấy token
      try {
        const response = await msalInstance.acquireTokenSilent({
          scopes: graphScopes,
          account: accounts[0],
        });
        return {
          success: true,
          account: accounts[0],
          message: 'Đã đăng nhập sẵn!',
        };
      } catch (silentError) {
        // Nếu không thể lấy token im lặng, thử popup
      }
    }

    // Thử đăng nhập bằng popup
    try {
      const loginResponse = await msalInstance.loginPopup({
        scopes: graphScopes,
        prompt: 'select_account', // Cho phép chọn tài khoản
      });
      
      return {
        success: true,
        account: loginResponse.account,
        message: 'Đăng nhập thành công!',
      };
    } catch (popupError) {
      // Nếu popup thất bại (bị block hoặc user cancel), thử redirect
      if (popupError.errorCode === 'user_cancelled' || popupError.errorCode === 'popup_window_error') {
        // Sử dụng redirect thay vì popup
        await msalInstance.loginRedirect({
          scopes: graphScopes,
          prompt: 'select_account',
        });
        return {
          success: false,
          error: popupError.message,
          message: 'Đang chuyển hướng đến trang đăng nhập...',
        };
      }
      throw popupError;
    }
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: error.message || error.errorCode || 'Unknown error',
      message: error.errorCode === 'user_cancelled' 
        ? 'Đăng nhập bị hủy bởi người dùng.'
        : `Đăng nhập thất bại: ${error.message || error.errorCode || 'Vui lòng thử lại.'}`,
    };
  }
};

/**
 * Đăng xuất khỏi OneDrive
 */
export const logoutFromOneDrive = async () => {
  try {
    // Đảm bảo MSAL đã được initialize
    if (!msalInstance.getConfiguration()) {
      await msalInstance.initialize();
    }

    const accounts = msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      try {
        await msalInstance.logoutPopup({
          account: accounts[0],
        });
      } catch (popupError) {
        // Nếu popup thất bại, thử logout redirect
        if (popupError.errorCode === 'popup_window_error') {
          await msalInstance.logoutRedirect({
            account: accounts[0],
          });
          return { success: true, message: 'Đang chuyển hướng để đăng xuất...' };
        }
        throw popupError;
      }
    }
    return { success: true, message: 'Đăng xuất thành công!' };
  } catch (error) {
    console.error('Logout error:', error);
    return { 
      success: false, 
      error: error.message || error.errorCode || 'Unknown error',
      message: `Đăng xuất thất bại: ${error.message || error.errorCode || 'Vui lòng thử lại.'}`,
    };
  }
};

/**
 * Kiểm tra trạng thái đăng nhập
 */
export const isLoggedIn = () => {
  const accounts = msalInstance.getAllAccounts();
  return accounts.length > 0;
};

/**
 * Lấy thông tin tài khoản hiện tại
 */
export const getCurrentAccount = () => {
  const accounts = msalInstance.getAllAccounts();
  return accounts.length > 0 ? accounts[0] : null;
};

/**
 * Lấy danh sách thư mục trong OneDrive
 */
export const getOneDriveFolders = async (path = '') => {
  try {
    const client = await getGraphClient();
    const endpoint = path 
      ? `/me/drive/root:/${path}:/children`
      : '/me/drive/root/children';
    
    const response = await client.api(endpoint).get();
    return {
      success: true,
      folders: response.value.filter(item => item.folder),
      files: response.value.filter(item => !item.folder),
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: 'Không thể lấy danh sách thư mục.',
    };
  }
};

/**
 * Tạo thư mục mới trong OneDrive
 */
export const createOneDriveFolder = async (folderName, parentPath = '') => {
  try {
    const client = await getGraphClient();
    const endpoint = parentPath
      ? `/me/drive/root:/${parentPath}:/children`
      : '/me/drive/root/children';
    
    const response = await client.api(endpoint).post({
      name: folderName,
      folder: {},
      '@microsoft.graph.conflictBehavior': 'rename',
    });
    
    return {
      success: true,
      folder: response,
      message: 'Tạo thư mục thành công!',
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: 'Không thể tạo thư mục.',
    };
  }
};

/**
 * Upload file lên OneDrive
 */
export const uploadFileToOneDrive = async (file, folderPath = '') => {
  try {
    const client = await getGraphClient();
    
    // Tạo upload session cho file lớn (>4MB) hoặc upload trực tiếp cho file nhỏ
    const fileSize = file.size;
    const maxChunkSize = 4 * 1024 * 1024; // 4MB
    
    if (fileSize < maxChunkSize) {
      // Upload trực tiếp cho file nhỏ
      const endpoint = folderPath
        ? `/me/drive/root:/${folderPath}/${file.name}:/content`
        : `/me/drive/root:/${file.name}:/content`;
      
      const arrayBuffer = await file.arrayBuffer();
      const response = await client
        .api(endpoint)
        .put(arrayBuffer);
      
      return {
        success: true,
        file: response,
        message: 'Upload file thành công!',
      };
    } else {
      // Upload từng chunk cho file lớn
      return await uploadLargeFile(client, file, folderPath);
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: 'Không thể upload file.',
    };
  }
};

/**
 * Upload file lớn bằng cách chia nhỏ
 */
const uploadLargeFile = async (client, file, folderPath) => {
  try {
    const maxChunkSize = 4 * 1024 * 1024; // 4MB
    const endpoint = folderPath
      ? `/me/drive/root:/${folderPath}/${file.name}:/createUploadSession`
      : `/me/drive/root:/${file.name}:/createUploadSession`;
    
    // Tạo upload session
    const uploadSession = await client.api(endpoint).post({
      item: {
        '@microsoft.graph.conflictBehavior': 'rename',
        name: file.name,
      },
    });
    
    const uploadUrl = uploadSession.uploadUrl;
    const totalSize = file.size;
    let uploadedSize = 0;
    
    // Upload từng chunk
    while (uploadedSize < totalSize) {
      const chunkSize = Math.min(maxChunkSize, totalSize - uploadedSize);
      const chunk = await file.slice(uploadedSize, uploadedSize + chunkSize).arrayBuffer();
      
      const response = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Length': chunkSize.toString(),
          'Content-Range': `bytes ${uploadedSize}-${uploadedSize + chunkSize - 1}/${totalSize}`,
        },
        body: chunk,
      });
      
      if (!response.ok) {
        throw new Error(`Upload chunk thất bại: ${response.statusText}`);
      }
      
      uploadedSize += chunkSize;
    }
    
    return {
      success: true,
      message: 'Upload file thành công!',
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: 'Không thể upload file lớn.',
    };
  }
};

/**
 * Lấy thông tin thư mục OneDrive root
 */
export const getOneDriveRootInfo = async () => {
  try {
    const client = await getGraphClient();
    const response = await client.api('/me/drive/root').get();
    
    return {
      success: true,
      root: response,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
};

