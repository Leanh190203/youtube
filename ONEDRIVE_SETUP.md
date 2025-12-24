# Hướng Dẫn Cấu Hình OneDrive Integration

Hướng dẫn này sẽ giúp bạn thiết lập kết nối OneDrive cho ứng dụng React của bạn.

## Bước 1: Đăng Ký Ứng Dụng Trên Azure Portal

1. Truy cập [Azure Portal](https://portal.azure.com/)
2. Đăng nhập bằng tài khoản Microsoft của bạn
3. Tìm kiếm "Azure Active Directory" hoặc "Microsoft Entra ID"
4. Chọn **App registrations** (Đăng ký ứng dụng)
5. Click **New registration** (Đăng ký mới)

## Bước 2: Tạo App Registration

1. **Name**: Nhập tên ứng dụng của bạn (ví dụ: "My YouTube Downloader")
2. **Supported account types**: 
   - Chọn **"Accounts in any organizational directory and personal Microsoft accounts"** để hỗ trợ cả tài khoản cá nhân và doanh nghiệp
3. **Redirect URI**: 
   - **QUAN TRỌNG**: Platform phải là **Single-page application (SPA)** - KHÔNG chọn "Web"!
   - URI: `http://localhost:3000` (cho development)
   - Sau khi deploy, thêm thêm production URL
4. Click **Register**

## Bước 3: Cấu Hình API Permissions

1. Trong App Registration vừa tạo, chọn **API permissions** (Quyền API)
2. Click **Add a permission**
3. Chọn **Microsoft Graph**
4. Chọn **Delegated permissions** (Ủy quyền)
5. Tìm và chọn các quyền sau:
   - `Files.ReadWrite.All` - Đọc và ghi file trên OneDrive
   - `User.Read` - Đọc thông tin người dùng
   - `offline_access` - Refresh token (đã có sẵn)
6. Click **Add permissions**
7. **Quan trọng**: Click **Grant admin consent** nếu bạn là admin (hoặc yêu cầu admin cấp quyền)

## Bước 4: Lấy Client ID

1. Trong App Registration, chọn **Overview**
2. Copy **Application (client) ID** - đây là Client ID bạn cần
3. Client ID hiện tại: `a7077861-6229-4ba3-86e3-d3e44af9c7da`

## Bước 5: Cấu Hình Ứng Dụng

### Tạo file `.env` trong thư mục `my-app`

Tạo file `.env` trong thư mục gốc của project (`my-app/.env`):

```env
REACT_APP_AZURE_CLIENT_ID=a7077861-6229-4ba3-86e3-d3e44af9c7da
```

Client ID đã được cấu hình: `a7077861-6229-4ba3-86e3-d3e44af9c7da`

### Hoặc cập nhật trực tiếp trong `msalConfig.js`

Nếu không muốn dùng `.env`, bạn có thể cập nhật trực tiếp trong file `src/config/msalConfig.js`:

```javascript
export const msalConfig = {
  auth: {
    clientId: 'a7077861-6229-4ba3-86e3-d3e44af9c7da', // Application (client) ID
    authority: 'https://login.microsoftonline.com/common',
    redirectUri: window.location.origin,
  },
  // ...
};
```

## Bước 6: Cấu Hình Redirect URI cho Production

Khi deploy ứng dụng lên production:

1. Quay lại Azure Portal > App Registration
2. Chọn **Authentication**
3. Thêm Redirect URI mới:
   - Platform: **Single-page application (SPA)** - Đảm bảo chọn đúng platform này!
   - URI: URL production của bạn (ví dụ: `https://yourdomain.com`)
4. Lưu lại

## Bước 6.5: Kiểm Tra Cấu Hình Authentication (QUAN TRỌNG)

**Nếu gặp lỗi "AADSTS70002: The provided request must include a 'client_secret'", làm theo các bước sau:**

1. Vào Azure Portal > App Registration > Chọn app của bạn
2. Chọn **Authentication** (Xác thực)
3. Kiểm tra phần **Platform configurations**:
   - **ĐẢM BẢO** có platform **Single-page application (SPA)**
   - **KHÔNG** được có platform **Web** cho redirect URI `http://localhost:3000`
   - Nếu có platform "Web", **XÓA** nó đi (click vào và chọn Delete)
4. Nếu chưa có SPA platform, click **Add a platform** và chọn **Single-page application**
5. Thêm Redirect URI: `http://localhost:3000`
6. Click **Configure** để lưu
7. **Lưu ý**: Chỉ nên có **1 platform type** cho mỗi redirect URI (SPA cho React app)

## Bước 7: Kiểm Tra

1. Chạy ứng dụng: `npm start`
2. Chọn **OneDrive** trong dropdown "Lưu trữ"
3. Click nút kết nối (icon folder)
4. Đăng nhập bằng tài khoản Microsoft của bạn
5. Chấp nhận các quyền được yêu cầu
6. Nếu thành công, bạn sẽ thấy thông báo "Kết nối thành công!"

## Các Tính Năng Đã Tích Hợp

### ✅ Đăng nhập/Đăng xuất OneDrive
- Đăng nhập bằng popup Microsoft
- Tự động lưu session
- Đăng xuất khi cần

### ✅ Quản lý File và Thư mục
- Xem danh sách thư mục trong OneDrive
- Tạo thư mục mới
- Upload file lên OneDrive
- Hỗ trợ upload file lớn (chia nhỏ tự động)

### ✅ Trạng thái Kết nối
- Hiển thị trạng thái đăng nhập
- Hiển thị tên tài khoản đã kết nối
- Thông báo lỗi/thành công

## Sử Dụng API

### Upload File lên OneDrive

```javascript
import { uploadFileToOneDrive } from '../services/onedriveService';

// Trong component
const handleUpload = async (file) => {
  const result = await uploadFileToOneDrive(file, 'folder-path');
  if (result.success) {
    console.log('Upload thành công!', result.file);
  }
};
```

### Tạo Thư mục

```javascript
import { createOneDriveFolder } from '../services/onedriveService';

const handleCreateFolder = async () => {
  const result = await createOneDriveFolder('Tên thư mục', 'parent-path');
  if (result.success) {
    console.log('Tạo thư mục thành công!', result.folder);
  }
};
```

### Lấy Danh sách Thư mục

```javascript
import { getOneDriveFolders } from '../services/onedriveService';

const handleGetFolders = async () => {
  const result = await getOneDriveFolders('path');
  if (result.success) {
    console.log('Folders:', result.folders);
    console.log('Files:', result.files);
  }
};
```

## Xử Lý Lỗi Thường Gặp

### Lỗi: "AADSTS50011: The redirect URI specified..."
- **Nguyên nhân**: Redirect URI không khớp với cấu hình trong Azure
- **Giải pháp**: Kiểm tra lại Redirect URI trong Azure Portal và `msalConfig.js`

### Lỗi: "AADSTS65005: The application requires access to a service..."
- **Nguyên nhân**: Chưa cấp quyền (consent) cho ứng dụng
- **Giải pháp**: Admin cần click "Grant admin consent" trong Azure Portal

### Lỗi: "AADSTS70002: The provided request must include a 'client_secret'"
- **Nguyên nhân**: App Registration được cấu hình như Web Application thay vì SPA, hoặc redirect URI được đăng ký với platform "Web" thay vì "Single-page application"
- **Giải pháp**: 
  1. Vào Azure Portal > App Registration > Authentication
  2. Xóa tất cả redirect URI có platform type "Web" cho localhost:3000
  3. Thêm lại redirect URI với platform type **Single-page application (SPA)**
  4. Đảm bảo chỉ có platform SPA, không có platform Web
  5. Lưu và thử lại

### Lỗi: "InteractionRequiredError"
- **Nguyên nhân**: Cần đăng nhập lại hoặc refresh token hết hạn
- **Giải pháp**: Hệ thống sẽ tự động mở popup đăng nhập lại

## Bảo Mật

⚠️ **Lưu ý quan trọng**:
- **KHÔNG** commit file `.env` lên Git
- Thêm `.env` vào `.gitignore`
- Client ID có thể public nhưng nên bảo mật
- Sử dụng HTTPS trong production
- Cấu hình CORS đúng cách

## Tài Liệu Tham Khảo

- [Microsoft Identity Platform Documentation](https://docs.microsoft.com/en-us/azure/active-directory/develop/)
- [MSAL.js Documentation](https://github.com/AzureAD/microsoft-authentication-library-for-js)
- [Microsoft Graph API](https://docs.microsoft.com/en-us/graph/overview)
- [OneDrive API](https://docs.microsoft.com/en-us/onedrive/developer/rest-api/)

## Hỗ Trợ

Nếu gặp vấn đề, kiểm tra:
1. Console log trong trình duyệt (F12)
2. Network tab để xem các request
3. Azure Portal > App Registration > Logs để xem lỗi authentication

