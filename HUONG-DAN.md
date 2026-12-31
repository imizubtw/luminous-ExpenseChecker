# Cài đặt (chỉ bấm chuột)
## 1. Tạo Firebase (console.firebase.google.com)
1. Create a project, đặt tên, tắt Google Analytics cũng được.
2. Authentication → Get started → Google → Enable → chọn email → Save.
3. Firestore Database → Create database → Standard → chọn location asia-southeast1 → Production mode.
4. Tab Rules: xoá hết, dán nội dung file firestore.rules (mở bằng Notepad) → Publish.
5. Project settings (bánh răng) → Your apps → biểu tượng </> → đặt tên → Register. Copy đoạn bắt đầu bằng `const firebaseConfig = {` đến `};`
## 2. Dán cấu hình
Mở js/config.js bằng Notepad, xoá hết, dán đoạn vừa copy, thêm chữ `export ` ngay trước `const`, lưu lại.
## 3. GitHub
github.com → New repository → uploading an existing file → mở thư mục đã giải nén, chọn TẤT CẢ file và thư mục bên trong, kéo thả vào → Commit changes.
## 4. Vercel
vercel.com → Add New → Project → Import repo → Framework Preset: Other → Deploy.
## 5. Cho phép tên miền
Firebase → Authentication → Settings → Authorized domains → Add domain → dán tên miền Vercel (vd ten-app.vercel.app, không có https://).
## 6. Lên điện thoại
Mở link. iPhone (Safari): Chia sẻ → Thêm vào MH chính. Android (Chrome): menu ⋮ → Thêm vào màn hình chính.
## Kiểm tra
Ghi 1 khoản trên điện thoại, máy tính thấy ngay. Đăng nhập tài khoản Google khác thì phải thấy sổ trống.
