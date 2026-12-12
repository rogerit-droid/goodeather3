# GoodWeatherVN – Báo cáo kiểm tra mã nguồn vòng 1

> **Lưu ý:** Đây là báo cáo lịch sử trước khi sửa. Các vấn đề triển khai Vercel
> nêu dưới đây đã được khắc phục; xem [`VERCEL_FIX_NOTES.md`](./VERCEL_FIX_NOTES.md).
> Entrypoint backend hiện là `server-app.ts` (đóng gói thành `dist/server.mjs`).
>
> **Cập nhật 2026-12-12 (giảm rủi ro pháp lý):** Tính năng ủng hộ/SePay, đọc
> và phát lại bản tin chính thức/GDACS, cùng các nhãn cảnh báo bão/rét do ứng
> dụng tự tạo đã được **gỡ bỏ**. Ứng dụng nay chỉ là công cụ tra cứu và tổng
> hợp liên kết; dữ liệu mô hình (Open-Meteo) được ghi rõ là tham khảo, không
> phải dự báo/cảnh báo chính thức. Mọi cảnh báo chính thức phải theo cơ quan
> khí tượng có thẩm quyền. Các mục về Donate/bản tin chính thức trong báo cáo
> dưới đây chỉ còn giá trị lịch sử và không phản ánh mã nguồn hiện tại.

Ngày kiểm tra: 19/11/2026  
Nguồn: ZIP do người dùng tải lên.  
Phạm vi: kiểm tra cấu trúc, cấu hình, luồng xác thực, API backend, PWA và khả năng triển khai.

## 1. Tổng quan mã nguồn

- Frontend: React 19, TypeScript, Vite 6, Tailwind CSS 4.
- Backend: Express 4 trong `server.ts`, chạy bằng `tsx` ở môi trường phát triển.
- AI: `@google/genai`, đọc khóa từ `GEMINI_API_KEY` phía máy chủ.
- Xác thực hiện có: Firebase Authentication + Google OAuth popup.
- Bản đồ: Leaflet.
- PWA: `vite-plugin-pwa`, manifest riêng trong `public/manifest.json`, service worker và cache ngoại tuyến.
- Các mô-đun hiện có: dự báo, dữ liệu 34 tỉnh/thành, bản đồ, vệ tinh, cảnh báo, mô hình khoa học, tư vấn AI, Google Calendar/Gmail, giao thông.

## 2. Các vấn đề đã xác định từ mã nguồn

### P0 – Chặn triển khai/ảnh hưởng bảo mật

1. **Backend chưa tương thích trực tiếp với Vercel Functions**
   - `server.ts` tự tạo HTTP server và gọi `listen(PORT, ...)` ở cuối file.
   - Chưa có entrypoint serverless/API route dành cho Vercel.
   - `package.json` build tạo `dist/server.cjs`, nhưng không có cấu hình Vercel tương ứng để biến Express server thành function.
   - Cần thiết kế lại điểm khởi tạo backend trước khi xác nhận deploy trên Vercel hoạt động.

2. **Health endpoint công bố trạng thái bảo mật không được chứng minh trong code**
   - `/api/health` trả về `rateLimit: 'Active (100 req/min)'`, TLS 1.3/AES-256-GCM và trạng thái kiểm toán.
   - Không tìm thấy middleware rate-limit, cấu hình mã hóa ứng dụng hoặc quy trình kiểm toán tương ứng trong mã nguồn được cung cấp.
   - Đây là thông tin dễ gây hiểu nhầm; cần bỏ các tuyên bố không được triển khai/kiểm chứng.

3. **API backend chưa có lớp xác thực và phân quyền chung**
   - Các route AI, thông báo và giao thông đang được khai báo trực tiếp trên Express.
   - Không thấy middleware xác minh Firebase ID token (`verifyIdToken`) hoặc kiểm tra vai trò admin.
   - Các endpoint tiêu tốn tài nguyên AI có thể bị gọi công khai nếu không có lớp bảo vệ bổ sung.

4. **Chưa có giới hạn tốc độ thực tế**
   - Không thấy `express-rate-limit` hoặc cơ chế tương đương trong dependency và server middleware.
   - Cần giới hạn riêng cho AI, upload, đăng nhập và endpoint công khai; thêm giới hạn body size, timeout và kiểm tra dữ liệu đầu vào.

### P1 – Sai lệch chức năng so với yêu cầu sản phẩm

5. **Xác thực hiện tại không phải đăng ký/đăng nhập email-mật khẩu**
   - `src/lib/firebaseAuth.ts` chỉ dùng `signInWithPopup` với `GoogleAuthProvider`.
   - Chưa thấy `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `sendPasswordResetEmail` hoặc xác minh email.
   - Luồng hiện tại yêu cầu quyền Gmail/Calendar khá rộng ngay khi đăng nhập (có `mail.google.com`, Gmail read/send/compose và Calendar scopes). Nên tách đăng nhập ứng dụng khỏi việc người dùng tự nguyện kết nối Google Workspace.

6. **Chưa có AI Reader**
   - Không thấy mô-đun upload PDF/PNG/JPG, OCR, quản lý tài liệu, xử lý trang, TTS hoặc trình phát audio.

7. **Chưa có hệ thống Donate/Admin**
   - Không thấy cấu hình tài khoản ngân hàng, QR, lịch sử ủng hộ, webhook thanh toán, bảng quản trị, vai trò admin hoặc nhật ký người dùng.

8. **Thông tin tác giả không thống nhất với yêu cầu**
   - `server.ts`, `index.html`, `src/data/translations.ts` và `SecurityAuthorModal.tsx` hiện dùng tên `rogers` và/hoặc email `rogerit@homnreen-vn.com`.
   - Cần cập nhật hiển thị tác giả theo thông tin người dùng đã cung cấp: Roger Chen / tranthanh071990qt@gmail.com.

### P2 – Chất lượng, vận hành và trải nghiệm

9. **Phụ thuộc bên ngoài và API chưa có kiểm thử tự động**
   - Frontend gọi nhiều API nội bộ và dịch vụ bên ngoài. Chưa thấy bộ test unit/integration/e2e hoặc health checks cho từng upstream.
   - Cần bổ sung timeout, retry có kiểm soát, xử lý lỗi HTTP, schema validation và trạng thái loading/error rõ ràng.

10. **Dữ liệu thời tiết có thể bị hiểu nhầm là dự báo thật**
    - `/api/weather/data` có dữ liệu dựng sẵn và hàm `generateForecastForDate` làm fallback.
    - Cần phân biệt rõ dữ liệu mô phỏng/fallback với dữ liệu quan trắc/dự báo từ nhà cung cấp, kèm nguồn và thời điểm cập nhật.

11. **Cache PWA cần rà soát tính mới của dữ liệu**
    - Workbox cấu hình NetworkFirst và lưu dữ liệu API thời tiết tối đa 7 ngày, vệ tinh 24 giờ.
    - Với dữ liệu thời tiết/cảnh báo nguy hiểm, cần có nhãn dữ liệu cũ, thời gian cập nhật và chính sách không hiển thị cache cũ như dữ liệu trực tiếp.

12. **Chưa thể xác nhận build/lint thành công trong môi trường kiểm tra**
    - `npm install` không hoàn tất trong thời gian chờ.
    - `npm run lint` thất bại vì thiếu type definitions `vite/client` và `vite-plugin-pwa/client`, do dependencies chưa được cài đầy đủ.
    - Vì vậy chưa có kết luận rằng dự án build được hoặc không build được; cần cài dependencies hoàn chỉnh rồi chạy lại.

## 3. Kiến trúc mục tiêu đề xuất

- Giữ React/Vite và các mô-đun thời tiết đang có nếu vượt qua kiểm thử.
- Tách backend thành các API functions tương thích Vercel hoặc chuyển backend sang dịch vụ Node hosting riêng; không dùng `listen()` bên trong Vercel Function.
- Tiếp tục Firebase Auth, bổ sung email/password, email verification và reset password; dùng Firestore/Storage hoặc dịch vụ dữ liệu tương đương với Security Rules.
- Xác minh Firebase ID token ở server; quyền admin phải được cấp ở server/custom claims, không dựa vào cờ trong trình duyệt.
- AI Reader: upload có giới hạn, kiểm tra MIME/signature, quét file, OCR theo trang, hiệu chỉnh văn bản, TTS theo đoạn, lưu tiến độ đọc và xóa dữ liệu theo yêu cầu.
- Donate: QR tạo từ cấu hình admin, ghi nhận giao dịch qua webhook nhà cung cấp; không đánh dấu đã thanh toán chỉ dựa trên ảnh chụp màn hình.
- Nhật ký: lưu các sự kiện cần thiết, không ghi mật khẩu/token/nội dung riêng tư; có thời hạn lưu và phân quyền truy cập.

## 4. Cấu hình/đầu vào cần có trước production

- Quyền truy cập repository hoặc dự án Vercel để triển khai và kiểm thử thật.
- Các biến môi trường mới (không gửi giá trị bí mật qua chat): Firebase project config, Gemini API key, storage/database config, email provider config, payment webhook secret.
- Xác nhận nhà cung cấp email và thanh toán tại Việt Nam.
- Admin đầu tiên phải được bootstrap an toàn qua server/console, không cho phép người dùng tự đăng ký thành admin.

## 5. Trạng thái

Đã hoàn tất kiểm tra tĩnh vòng 1 đối với cấu trúc và các tệp chính. Chưa sửa/triển khai mã nguồn, chưa chạy được build/test do dependency installation chưa hoàn tất. Không có kết luận nào trong báo cáo này khẳng định hệ thống production đã được kiểm thử.
