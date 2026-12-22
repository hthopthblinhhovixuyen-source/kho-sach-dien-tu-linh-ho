# Bản thử nghiệm quản trị — Trường Tiểu học Linh Hồ

**Không triển khai nhánh này lên GitHub Pages trước khi chủ sở hữu duyệt.**
Nhánh gốc main và QR không đổi. Nhánh backup-before-firebase-20261222 lưu mã nguồn gốc.

## Chạy thử không cần Firebase
Phục vụ thư mục qua HTTP (ví dụ: python3 -m http.server 8000). Mở /index.html và /admin.html.
Khi firebase-config.js là null, admin là bản demo không xác thực, mọi chỉnh sửa chỉ ở bộ nhớ phiên hiện tại và không gửi lên máy chủ. Xuất/nhập JSON kiểm tra được; đặt lại khi tải lại trang. Không được dùng chế độ này như trang quản trị thực.

## Thiết lập Firebase (chủ sở hữu cần thực hiện hoặc cấp quyền)
1. Tạo dự án Firebase của trường, chọn Firestore ở chế độ production. Không bật billing nếu không cần. Bật Email/Password trong Authentication; cấu hình chính sách mật khẩu ít nhất 12 ký tự.
2. Thêm Web App, sao chép cấu hình công khai Web App vào firebase-config.js (thay null). Không bao giờ lưu mật khẩu, token hay khóa service account trong GitHub.
3. Triển khai firestore.rules và firestore.indexes.json vào đúng dự án. Dùng Firebase CLI đã đăng nhập: firebase deploy --only firestore --project <PROJECT_ID>. Xác nhận rules không cho đăng nhập thường ghi dữ liệu.
4. Tạo tài khoản quản trị bằng Firebase Console, dùng email do chủ sở hữu chỉ định; đặt mật khẩu qua email khôi phục. Thêm document admins/<UID> từ console, ví dụ trường enabled: true (quy tắc dùng sự tồn tại của document; muốn thu hồi thì xóa document). Xác minh email từ trang admin; không tự đăng ký tài khoản qua giao diện.
5. Thêm hthopthblinhhovixuyen-source.github.io vào Authentication > Settings > Authorized domains; cài đặt email templates và miền/URL chuyển hướng phù hợp cho xác minh/đặt lại mật khẩu. Bảo vệ tài khoản Google quản trị Firebase bằng 2FA.
6. Đăng nhập thử tài khoản quản trị, khởi tạo 107 đầu mục từ books.json, kiểm tra số lượng và liên kết. Dùng tài khoản không có admins/<UID> thử ghi phải bị từ chối; người chưa xác minh email cũng bị từ chối. Người không đăng nhập chỉ đọc catalog/current; không đọc nhật ký. Kiểm thử đổi mật khẩu, gửi mail khôi phục, đăng xuất, các phiên cập nhật đồng thời, sao lưu/khôi phục. Kiểm tra trên môi trường thử nghiệm trước khi trực tuyến.
7. Chỉ sau khi người dùng duyệt, gộp nhánh vào main để GitHub Actions xuất bản tại URL hiện có. Không chạy workflow_dispatch trên nhánh preview.

## Dữ liệu
- books.json: nguyên vẹn 107 đầu mục, thêm mã ổn định; 28 nguồn # chưa cập nhật.
- catalog/current: một tài liệu công khai với books, revision, updatedAt; chỉ UID quản trị đã xác minh email mới được ghi. Giữ tối đa 300 đầu mục, giới hạn dữ liệu ở trình khách 700 KB. Các phần tử danh mục được kiểm tra bởi mã ứng dụng; rules kiểm tra toàn bộ cấu trúc, vai trò, revision và số lượng, không thể xác thực từng phần tử mảng tùy ý. Không đưa thông tin cá nhân vào danh mục công khai.
- audit: nhật ký thao tác do ứng dụng ghi trong cùng transaction; người quản trị đã được cấp quyền mới đọc. Không phải nhật ký chống giả mạo từ chính quản trị viên.
- Dữ liệu gốc được hiển thị khi chưa có cấu hình/dữ liệu trực tuyến hoặc mất kết nối; có thông báo khi đồng bộ thất bại. Sau xuất bản, tải lại trang để lấy cập nhật. Không lưu mật khẩu trong trình ứng dụng.
- Khôi phục JSON thay toàn bộ danh mục có xác nhận và xuất bản sao trước. Dùng transaction kiểm soát revision, không đè phiên cập nhật khác.
