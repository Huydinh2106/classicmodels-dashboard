# ClassicModels Analytics Dashboard

Dự án Full-stack Web Application phân tích dữ liệu trên cơ sở dữ liệu mẫu ClassicModels.

## 🚀 Tính Năng Chính
- **Dashboard Tổng Quan**: Hiển thị các chỉ số cốt lõi (Số khách hàng, Số đơn hàng, Tổng doanh thu) và đơn hàng mới nhất.
- **Tìm Kiếm Nâng Cao**: Lọc và phân trang theo Khách hàng, Sản phẩm, Đơn hàng.
- **Biểu Đồ Trực Quan (Chart.js)**: Phân tích doanh thu theo thời gian, quốc gia, dòng sản phẩm.
- **Pivot Table (PivotTable.js)**: Bảng phân tích đa chiều (kéo thả) để tạo các báo cáo doanh thu động.
- **Chatbot Thông Minh**: Trợ lý ảo hỗ trợ truy vấn các câu hỏi tiếng Việt về CSDL.

## 💻 Công Nghệ Sử Dụng
- **Backend:** Node.js, Express
- **Cơ Sở Dữ Liệu:** MySQL, Sequelize ORM
- **Frontend:** Vanilla HTML/CSS/JS, Lucide Icons, Segoe UI
- **Thư viện:** Chart.js, PivotTable.js, jQuery, jQuery UI

## 🛠 Cài Đặt Khởi Chạy

### 1. Database
- Tạo CSDL MySQL có tên `classicmodels`.
- Import file `backend/classicmodels.sql` vào CSDL vừa tạo.

### 2. Backend
Cài đặt thư viện:
```bash
cd backend
npm install
```

Tạo file `.env` trong thư mục `backend` với nội dung sau:
```env
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=classicmodels
PORT=3000
```

Chạy Server:
```bash
node server.js
# Hoặc nodemon server.js
```

### 3. Frontend
Frontend sử dụng file tĩnh (Static file) chia sẻ từ Express backend. Sau khi backend chạy, giao diện sẽ xuất hiện tại:
[http://localhost:3000](http://localhost:3000)

## 📌 Ghi Chú
Dự án được xây dựng với hệ thống Dark theme hiện đại, áp dụng Glassmorphism vào thiết kế các thẻ. Icons hoàn toàn là dạng SVG nét mỏng chuyên nghiệp (Lucide).
