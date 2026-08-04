<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MySQL-8-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL">
  <img src="https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis">
  <img src="https://img.shields.io/badge/Gemini_AI-2.0_Flash-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini AI">
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/EJS-Template-B4CA65?style=for-the-badge&logo=ejs&logoColor=black" alt="EJS">
</p>

<p align="center">
  <strong>🇻🇳 Tiếng Việt</strong> · <a href="README.md">en English</a>
</p>

# 🌍 GoVie — Travel Blog & AI Assistant Platform

**GoVie** là nền tảng website/blog chia sẻ kinh nghiệm du lịch Việt Nam, kết hợp mạng xã hội và trợ lý ảo AI. Dự án xây dựng trên **Node.js (Express)** theo kiến trúc **MVC**, sử dụng **EJS** để render giao diện phía server (SSR), **MySQL 8** làm cơ sở dữ liệu, **Redis 7** quản lý session phân tán, và tích hợp **Google Gemini AI (2.0 Flash)** — hỗ trợ viết bài chuẩn SEO cũng như tư vấn du lịch trực tuyến cho người dùng.

---

## 📑 Mục Lục

- [Tính Năng Chính](#-tính-năng-chính)
- [Công Nghệ Sử Dụng](#%EF%B8%8F-công-nghệ-sử-dụng)
- [Kiến Trúc Dự Án](#-kiến-trúc-dự-án)
- [Yêu Cầu Hệ Thống](#-yêu-cầu-hệ-thống)
- [Hướng Dẫn Cài Đặt & Khởi Chạy](#-hướng-dẫn-cài-đặt--khởi-chạy)
- [Cấu Trúc Thư Mục](#-cấu-trúc-thư-mục)
- [Sơ Đồ Cơ Sở Dữ Liệu](#-sơ-đồ-cơ-sở-dữ-liệu)
- [Biến Môi Trường](#-biến-môi-trường)
- [API Endpoints](#-api-endpoints)
- [Đóng Góp](#-đóng-góp)
- [Giấy Phép](#-giấy-phép)

---

## ✨ Tính Năng Chính

### 👤 Phân Hệ Người Dùng (User Site)

| Tính năng | Mô tả |
|---|---|
| **Đăng ký & Đăng nhập** | Hỗ trợ đăng nhập bằng tài khoản nội bộ (xác minh mã OTP qua Email) hoặc đăng nhập nhanh bằng **Google OAuth 2.0**. |
| **Tương tác bài viết** | 👍 Thích (Like), 🔖 Đánh dấu (Bookmark), 💬 Bình luận & Reply bình luận lồng nhau. |
| **Trợ lý ảo Gemini Chatbot** | Chatbot tư vấn du lịch trực tiếp — gợi ý điểm đến, ngân sách, lịch trình dựa trên dữ liệu hệ thống và trả về link chi tiết tới bài viết liên quan. |
| **Thống kê lượt truy cập** | Tự động ghi nhận lượt truy cập khách độc nhất (gia hạn 30 phút/lần) để đo lường traffic. |
| **Quản lý hồ sơ** | Xem và chỉnh sửa thông tin cá nhân, avatar. |
| **Bài viết đã lưu / đã thích** | Xem lại danh sách bài viết đã bookmark hoặc đã like. |
| **Trang thông tin** | Giới thiệu, liên hệ, chính sách bảo mật, hướng dẫn sử dụng. |

### 🛡️ Phân Hệ Quản Trị (Admin Panel)

| Tính năng | Mô tả |
|---|---|
| **Dashboard thống kê** | Biểu đồ lượt xem, tương tác thành viên, phân bố danh mục (biểu đồ tròn), và lượng traffic theo thời gian. |
| **Quản lý danh mục & bài viết** | CRUD đầy đủ — thêm, sửa, xóa, chuyển đổi trạng thái `public`/`private`. |
| **Gemini AI Generator** | Viết bài tự động chuẩn SEO: định dạng cấu trúc HTML, tạo lịch trình dạng bảng, tự động nhúng Google Maps iframe. |
| **Quản lý người dùng** | Thêm/sửa/khóa tài khoản — hệ thống lập tức hủy Session trên Redis để bắt buộc đăng xuất ngay. |
| **Quản lý bình luận** | Duyệt, xóa bình luận và reply trên toàn hệ thống. |
| **Dọn dẹp bộ nhớ** | Quét và xóa ảnh rác trong `uploads/` không còn liên kết bởi bài viết hoặc danh mục nào. |
| **Nhật ký hệ thống (Audit Logs)** | Ghi chép toàn bộ hành động quản trị quan trọng để phục vụ giám sát. |

---

## 🛠️ Công Nghệ Sử Dụng

| Lớp | Công nghệ | Vai trò |
|---|---|---|
| **Runtime** | Node.js 22 | Nền tảng chạy JavaScript phía server |
| **Framework** | Express 4 | Server-side web framework |
| **Template Engine** | EJS | Render giao diện phía server (SSR) |
| **Database** | MySQL 8 (`mysql2`) | Lưu trữ dữ liệu quan hệ |
| **Session Store** | Redis 7 (`ioredis`, `connect-redis`) | Quản lý session phân tán |
| **AI** | Google Gemini 2.0 Flash (`@google/generative-ai`) | Chatbot tư vấn & viết bài tự động |
| **Authentication** | Passport.js, Google OAuth 2.0 | Xác thực người dùng đa kênh |
| **Email** | Nodemailer | Gửi mã OTP xác minh tài khoản |
| **File Upload** | Multer | Upload và quản lý ảnh bài viết |
| **Security** | bcrypt, crypto | Mã hóa mật khẩu, tạo token |
| **Logging** | Morgan | HTTP request logging |
| **Containerization** | Docker, Docker Compose | Triển khai MySQL, Redis, phpMyAdmin, RedisInsight |
| **Dev Tools** | Nodemon | Hot-reload khi phát triển |

---

## 🏗 Kiến Trúc Dự Án

Dự án tuân theo mô hình **MVC (Model – View – Controller)** với luồng xử lý:

```
                        Client Request
                             │
                             ▼
                ┌───────────────────────────┐
                │       app.js (Entry)      │
                │  Session · Passport · MW  │
                └─────────────┬─────────────┘
                              │
                              ▼
                ┌───────────────────────────┐
                │   Routers (src/routers/)  │
                │  Định tuyến URL → Ctrl    │
                └─────────────┬─────────────┘
                              │
                    ┌─────────┼─────────┐
                    ▼         ▼         ▼
              ┌──────────┐ ┌──────────┐ ┌──────────┐
              │Middleware│ │Controller│ │Validation│
              │  (Auth)  │ │(Business)│ │ (Input)  │
              └──────────┘ └────┬─────┘ └──────────┘
                                │
                         ┌──────┴──────┐
                         ▼             ▼
                   ┌──────────┐  ┌──────────┐
                   │  Models  │  │  Views   │
                   │ (MySQL)  │  │  (EJS)   │
                   └────┬─────┘  └──────────┘
                        │
                   ┌────┴────┐
                   ▼         ▼
                 MySQL     Redis
```

---

## 📋 Yêu Cầu Hệ Thống

### Cách 1 — Chạy bằng Docker (Khuyến nghị)

Chỉ cần cài:

- **Docker Desktop** (bao gồm Docker Compose)
- **Git**

> Toàn bộ stack (Node.js, MySQL, Redis) sẽ chạy trong container, không cần cài thêm gì.

### Cách 2 — Chạy trực tiếp (Development)

- **Node.js** >= 18 (khuyến nghị v22)
- **Docker & Docker Compose** (cho MySQL, Redis và các công cụ quản trị)
- **Git**

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### Bước 1 — Clone dự án

```bash
git clone <repository-url>
cd GOVIE
```

### Bước 2 — Cấu hình biến môi trường

```bash
cp .env-copy .env
```

Mở file `.env` và điền đầy đủ các giá trị cần thiết (xem [Biến Môi Trường](#-biến-môi-trường)).

### Bước 3 — Khởi chạy

#### 🐳 Docker (Khuyến nghị — một lệnh duy nhất)

```bash
docker compose up -d --build
```

> Lệnh này sẽ build app Node.js, khởi tạo MySQL, Redis và toàn bộ dịch vụ hỗ trợ. Database tự động import từ `database.sql`.

#### 💻 Development (chạy trực tiếp)

```bash
# Khởi động MySQL, Redis và công cụ quản trị
docker compose up -d db redis phpmyadmin redisinsight

# Cài đặt dependencies
npm install

# Chạy ở chế độ dev (hot-reload)
npm run dev

# Hoặc chạy production
npm start
```

### Bước 4 — Truy cập dịch vụ

Sau khi chạy thành công, các dịch vụ sẽ sẵn sàng tại:

| Dịch vụ | Địa chỉ | Ghi chú |
|---|---|---|
| 🌐 **GoVie App** | http://localhost:3000 | Ứng dụng chính |
| 🗄️ **MySQL Server** | `localhost:3306` | User: `root` / Pass: trong `.env` |
| 📊 **phpMyAdmin** | http://localhost:8081 | Quản lý MySQL qua giao diện web |
| ⚡ **Redis Server** | `localhost:6379` | Session store |
| 🔍 **RedisInsight** | http://localhost:5540 | Quản lý Redis qua giao diện web |

### Bước 5 — Khởi tạo cơ sở dữ liệu

> **Lưu ý:** Khi sử dụng Docker, file `database.sql` được mount tự động vào MySQL container. Database `travel_db` sẽ được tạo và import dữ liệu ngay lần đầu khởi chạy.

Nếu cần import thủ công:

```bash
# Import qua Docker CLI
docker exec -i govie-db-1 mysql -u root -p123456 travel_db < database.sql
```

Hoặc truy cập [phpMyAdmin](http://localhost:8081), chọn database `travel_db` và import file SQL.

### Bước 6 — Tạo tài khoản Admin

Có **2 cách** để có quyền Admin:

1. **Root Account:** Đặt Email đăng ký trùng với giá trị `ACCOUNT_ROOT` trong `.env` → tự động nhận quyền Admin tối cao.
2. **Thủ công:** Đăng ký tài khoản bình thường → truy cập [phpMyAdmin](http://localhost:8081) → mở bảng `users` → đổi cột `Role` thành `admin`.

---

## 📁 Cấu Trúc Thư Mục

```
GOVIE/
├── app.js                      # 🚀 Entry point — khởi tạo Express server
├── package.json                # 📦 Dependencies & scripts
├── Dockerfile                  # 🐳 Docker image (Node.js 22)
├── docker-compose.yml          # 🐳 Orchestration: App, MySQL, Redis, phpMyAdmin, RedisInsight
├── database.sql                # 🗄️ SQL schema (auto-import khi Docker khởi tạo lần đầu)
├── nodemon.json                # ⚙️ Cấu hình Nodemon (watch js, css, ejs, json)
├── .env                        # 🔐 Biến môi trường (không commit lên Git)
├── uploads/                    # 📸 Ảnh upload (bài viết, danh mục, avatar)
│
└── src/
    ├── config/                 # ⚙️ Cấu hình hệ thống
    │   ├── dbConfig.js         #    Connection pool MySQL
    │   ├── sessionConfig.js    #    Session + Redis store
    │   ├── googleAuthConfig.js #    Passport Google OAuth 2.0
    │   ├── geminiConfig.js     #    Google Gemini AI (2.0 Flash)
    │   ├── mailConfig.js       #    Nodemailer (gửi OTP)
    │   └── multerConfig.js     #    Upload file (Multer)
    │
    ├── routers/                # 🛣️ Định tuyến (13 file)
    │   ├── index.js            #    Router chính — đăng ký tất cả routes
    │   ├── siteRouter.js       #    Trang chủ, danh mục, giới thiệu, liên hệ, ...
    │   ├── authRouter.js       #    Đăng ký, đăng nhập, OTP, Google OAuth
    │   ├── postRouter.js       #    Chi tiết bài viết
    │   ├── categoriesRouter.js #    Danh mục du lịch
    │   ├── commentRouter.js    #    Bình luận & reply
    │   ├── likeRouter.js       #    Like bài viết
    │   ├── bookmarkRouter.js   #    Bookmark bài viết
    │   ├── geminiRouter.js     #    API chatbot Gemini & AI generator
    │   ├── infoUserRouter.js   #    Hồ sơ người dùng
    │   ├── visitRouter.js      #    Thống kê lượt truy cập
    │   ├── homeAdminRouter.js  #    Dashboard admin
    │   └── managerRouter.js    #    CRUD quản trị (bài viết, danh mục, user, logs)
    │
    ├── controllers/            # 🧠 Logic xử lý (12 file)
    │   ├── siteController.js   #    Render trang chủ, trang danh mục
    │   ├── authController.js   #    Đăng ký, đăng nhập, OTP, Google Auth
    │   ├── postController.js   #    Lấy & hiển thị bài viết
    │   ├── categoriesController.js #  Lấy danh mục
    │   ├── commentController.js #   CRUD bình luận
    │   ├── likeController.js   #    Toggle like
    │   ├── bookmarkController.js #  Toggle bookmark
    │   ├── geminiController.js #    Chat & AI content generation
    │   ├── infoUserController.js #  Cập nhật hồ sơ
    │   ├── visitController.js  #    Ghi nhận lượt truy cập
    │   ├── homeAdminController.js # Thống kê dashboard admin
    │   └── managerController.js #   Toàn bộ CRUD quản trị
    │
    ├── models/                 # 🗃️ Truy vấn Database (11 file)
    │   ├── homeModel.js        #    Query trang chủ (bài viết, danh mục, thống kê)
    │   ├── authModel.js        #    Query user (đăng ký, xác thực)
    │   ├── postModel.js        #    Query bài viết (CRUD, tìm kiếm)
    │   ├── categoriesModel.js  #    Query danh mục
    │   ├── commentModels.js    #    Query bình luận & reply
    │   ├── likeModel.js        #    Query like
    │   ├── bookmarkModel.js    #    Query bookmark
    │   ├── geminiModel.js      #    Query dữ liệu cho AI context
    │   ├── infoUserModel.js    #    Query hồ sơ user
    │   ├── visitModel.js       #    Query thống kê lượt truy cập
    │   └── managerModel.js     #    Query quản trị (tất cả bảng)
    │
    ├── middleware/              # 🔒 Middleware (2 file)
    │   ├── authMiddleware.js   #    Kiểm tra quyền truy cập (user/admin)
    │   └── visitMiddleware.js  #    Ghi nhận lượt truy cập tự động
    │
    ├── validation/             # ✅ Validation (2 file)
    │   ├── userValidate.js     #    Validate dữ liệu người dùng
    │   └── categoryValidate.js #    Validate dữ liệu danh mục
    │
    ├── views/                  # 🎨 Giao diện EJS Templates
    │   ├── partials/           #    12 component dùng chung
    │   │   ├── header.ejs      #      Header chính (navigation, search)
    │   │   ├── header_admin.ejs #     Header admin panel
    │   │   ├── footer.ejs      #      Footer
    │   │   ├── content.ejs     #      Content block trang chủ
    │   │   ├── slider.ejs      #      Image slider
    │   │   ├── chatbot.ejs     #      Giao diện chatbot Gemini
    │   │   ├── auth.ejs        #      Form đăng nhập/đăng ký
    │   │   ├── account.ejs     #      Menu tài khoản
    │   │   ├── notification.ejs #     Thông báo hệ thống
    │   │   ├── message_box.ejs #      Dialog xác nhận
    │   │   ├── blocked.ejs     #      Trang tài khoản bị khóa
    │   │   └── 404.ejs         #      Trang 404 Not Found
    │   │
    │   ├── user/               #    10 trang người dùng
    │   │   ├── home.ejs        #      Trang chủ
    │   │   ├── post.ejs        #      Chi tiết bài viết
    │   │   ├── categories.ejs  #      Danh mục du lịch
    │   │   ├── about.ejs       #      Giới thiệu
    │   │   ├── contact.ejs     #      Liên hệ
    │   │   ├── policy.ejs      #      Chính sách bảo mật
    │   │   ├── guide.ejs       #      Hướng dẫn sử dụng
    │   │   ├── info_user.ejs   #      Hồ sơ cá nhân
    │   │   ├── post_liked.ejs  #      Bài viết đã thích
    │   │   └── post_saved.ejs  #      Bài viết đã lưu
    │   │
    │   └── admin/              #    12 trang quản trị
    │       ├── home_admin.ejs      #  Dashboard thống kê
    │       ├── manager_post.ejs    #  Quản lý bài viết
    │       ├── manager_category.ejs # Quản lý danh mục
    │       ├── manager_user.ejs    #  Quản lý người dùng
    │       ├── manager_comments.ejs # Quản lý bình luận
    │       ├── manager_history.ejs #  Nhật ký hệ thống
    │       ├── add_posts.ejs       #  Thêm bài viết (+ AI Generator)
    │       ├── edit_post.ejs       #  Sửa bài viết
    │       ├── add_category.ejs    #  Thêm danh mục
    │       ├── edit_category.ejs   #  Sửa danh mục
    │       ├── add_user.ejs        #  Thêm người dùng
    │       └── edit_user.ejs       #  Sửa người dùng
    │
    └── public/                 # 📂 Static assets
        ├── css/style.css       #    Stylesheet chung
        ├── js/                 #    22 file JS client-side
        │   ├── auth.js         #      Xử lý form đăng ký/đăng nhập
        │   ├── chatbot.js      #      Giao diện chatbot Gemini
        │   ├── header.js       #      Navigation & search
        │   ├── header_admin.js #      Admin header interactions
        │   ├── post.js         #      Like, bookmark, comment
        │   ├── post_liked.js   #      Trang bài viết đã thích
        │   ├── post_saved.js   #      Trang bài viết đã lưu
        │   ├── contact.js      #      Trang liên hệ
        │   ├── footer.js       #      Footer interactions
        │   ├── info_user.js    #      Chỉnh sửa hồ sơ
        │   ├── home_admin.js   #      Dashboard charts (Chart.js)
        │   ├── add_post.js     #      Form thêm bài + AI generator
        │   ├── edit_post.js    #      Form sửa bài
        │   ├── add_category.js #      Form thêm danh mục
        │   ├── edit_category.js #     Form sửa danh mục
        │   ├── add_user.js     #      Form thêm user
        │   ├── edit_user.js    #      Form sửa user
        │   ├── manager_posts.js #     Table quản lý bài viết
        │   ├── manager_category.js #  Table quản lý danh mục
        │   ├── manager_user.js #      Table quản lý người dùng
        │   ├── manager_comments.js #  Table quản lý bình luận
        │   ├── manager_history.js #   Table nhật ký hệ thống
        │   └── validation/     #      Client-side validation scripts
        │
        └── img/                #    Hình ảnh tĩnh (icons, placeholders)
```

---

## 🗄 Sơ Đồ Cơ Sở Dữ Liệu

Hệ thống sử dụng **10 bảng** trong MySQL với quan hệ khóa ngoại:

```
 ┌──────────┐       ┌────────────┐       ┌──────────┐
 │  users   │──────<│   posts    │>──────│categories│
 │──────────│       │────────────│       │──────────│
 │ ID (PK)  │       │ ID (PK)    │       │ ID (PK)  │
 │ FullName │       │ Title      │       │ Name     │
 │ Email    │       │ Content    │       │ Desc     │
 │ Password │       │ Thumbnail  │       │ Image    │
 │ Role     │       │ CategoryID │       └──────────┘
 │ Status   │       │ UserID     │
 │ Avatar   │       │ Likes/Views│
 └─────┬────┘       │ Status     │
       │            │ Location   │
       │            └─────┬──────┘
       │                  │
       │       ┌──────────┼──────────┐
       │       │          │          │
       ▼       ▼          ▼          ▼
 ┌─────────┐ ┌────────┐ ┌─────────┐ ┌──────────┐
 │comments │ │ likes  │ │bookmarks│ │  views   │
 │─────────│ │────────│ │─────────│ │──────────│
 │ ID (PK) │ │UserID  │ │UserID   │ │ ID (PK)  │
 │ UserID  │ │PostID  │ │PostID   │ │ PostID   │
 │ PostID  │ └────────┘ └─────────┘ └──────────┘
 │ Content │
 └────┬────┘
      │
      ▼
 ┌─────────┐       ┌──────────┐       ┌───────────┐
 │ replies │       │  visits  │       │ historys  │
 │─────────│       │──────────│       │───────────│
 │ ID (PK) │       │Days/Mon/ │       │ ID (PK)   │
 │CommentID│       │Years (PK)│       │ UserID    │
 │ UserID  │       │ Counts   │       │ActionType │
 │ Content │       └──────────┘       │ Entity    │
 └─────────┘                          │Description│
                                      └───────────┘
```

### Tóm tắt quan hệ

| Bảng | Mô tả | Quan hệ |
|---|---|---|
| `users` | Thông tin người dùng | 1:N → posts, comments, replies, likes, bookmarks |
| `categories` | Danh mục du lịch | 1:N → posts |
| `posts` | Bài viết du lịch | N:1 ← users, categories · 1:N → comments, likes, bookmarks, views |
| `comments` | Bình luận bài viết | N:1 ← users, posts · 1:N → replies |
| `replies` | Phản hồi bình luận | N:1 ← users, comments |
| `likes` | Lượt thích | N:1 ← users, posts |
| `bookmarks` | Bài viết đã lưu | N:1 ← users, posts |
| `views` | Lượt xem bài viết | N:1 ← posts |
| `visits` | Thống kê truy cập theo ngày | Độc lập |
| `historys` | Nhật ký hành động quản trị | N:1 ← users |

---

## 🔐 Biến Môi Trường

Tạo file `.env` tại thư mục gốc (copy từ `.env-copy`):

### Cấu hình cơ bản

| Biến | Mô tả | Ví dụ |
|---|---|---|
| `SESSION_KEY` | Khóa bảo mật mã hóa session cookie | `my_secret_key_123` |
| `DOMAIN` | Domain ứng dụng | `http://localhost:3000/` |
| `ACCOUNT_ROOT` | Email tài khoản Admin tối cao | `admin@gmail.com` |

### Database & Cache

| Biến | Mô tả | Ví dụ |
|---|---|---|
| `DB_HOST` | Host MySQL | `db` (Docker) hoặc `localhost` |
| `DB_USERNAME` | Username MySQL | `root` |
| `DB_PASSWORD` | Mật khẩu MySQL | `123456` |
| `DB_DATABASE` | Tên database | `travel_db` |
| `URL_REDIS` | Chuỗi kết nối Redis | `redis://default:password@redis:6379` |

### Dịch vụ bên ngoài

| Biến | Mô tả | Ví dụ |
|---|---|---|
| `API_GEMINI` | Google Gemini API Key | `AIza...` |
| `APP_PASSWORD` | Mật khẩu ứng dụng Gmail (App Password) | `xxxx xxxx xxxx xxxx` |
| `MAIL_FROM` | Email gửi mã OTP | `your-email@gmail.com` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | `xxxxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | `GOCSPX-xxxxx` |
| `GOOGLE_CALLBACK_URL` | OAuth callback URL | `http://localhost:3000/auth/google/callback` |

> ⚠️ **Quan trọng:** Không bao giờ commit file `.env` lên Git. Hãy đảm bảo `.env` đã được thêm vào `.gitignore`.

---

## 📡 API Endpoints

### 🌐 Trang Công Khai (User Site)

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/` | Trang chủ |
| `GET` | `/danh-muc?id=:id` | Xem bài viết theo danh mục |
| `GET` | `/bai-viet?id=:id` | Chi tiết bài viết |
| `GET` | `/gioi-thieu` | Trang giới thiệu |
| `GET` | `/lien-he` | Trang liên hệ |
| `GET` | `/chinh-sach` | Chính sách bảo mật |
| `GET` | `/huong-dan` | Hướng dẫn sử dụng |

### 🔐 Xác Thực (Auth)

| Method | Endpoint | Mô tả |
|---|---|---|
| `POST` | `/auth/register` | Đăng ký tài khoản mới |
| `POST` | `/auth/login` | Đăng nhập |
| `GET` | `/auth/logout` | Đăng xuất |
| `POST` | `/auth/send-otp` | Gửi mã OTP qua email |
| `POST` | `/auth/verify-otp` | Xác minh mã OTP |
| `GET` | `/auth/google` | Đăng nhập bằng Google |
| `GET` | `/auth/google/callback` | Google OAuth callback |

### 💬 Tương Tác

| Method | Endpoint | Mô tả |
|---|---|---|
| `POST` | `/comment/add` | Thêm bình luận |
| `POST` | `/comment/reply` | Reply bình luận |
| `POST` | `/like/toggle` | Toggle like bài viết |
| `POST` | `/bookmark/toggle` | Toggle bookmark bài viết |
| `POST` | `/gemini/chat` | Gửi tin nhắn tới Gemini Chatbot |

### 👤 Người Dùng

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/info-user` | Xem hồ sơ cá nhân |
| `POST` | `/info-user/update` | Cập nhật hồ sơ |
| `GET` | `/bai-viet-da-luu` | Bài viết đã bookmark |
| `GET` | `/bai-viet-da-thich` | Bài viết đã like |

### 🛡️ Quản Trị (Admin — yêu cầu role `admin`)

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/admin` | Dashboard thống kê |
| `GET/POST` | `/admin/manager/posts/*` | CRUD bài viết |
| `GET/POST` | `/admin/manager/categories/*` | CRUD danh mục |
| `GET/POST` | `/admin/manager/users/*` | Quản lý người dùng |
| `GET` | `/admin/manager/comments` | Quản lý bình luận |
| `GET` | `/admin/manager/history` | Nhật ký hệ thống |
| `POST` | `/gemini/generate` | AI viết bài tự động |

---

## 🧪 Scripts

| Lệnh | Mô tả |
|---|---|
| `npm start` | Chạy production (`node app.js`) |
| `npm run dev` | Chạy development với hot-reload (`nodemon --watch . --ext js,css,ejs,json`) |
| `docker compose up -d --build` | Build & khởi chạy toàn bộ stack qua Docker |
| `docker compose down` | Dừng tất cả container |
| `docker compose logs -f app` | Xem log real-time của app |

---

## 🤝 Đóng Góp

Mọi đóng góp đều được hoan nghênh! Quy trình:

1. **Fork** repository này
2. Tạo branch mới: `git checkout -b feature/ten-tinh-nang`
3. Commit thay đổi: `git commit -m "Thêm tính năng mới"`
4. Push lên branch: `git push origin feature/ten-tinh-nang`
5. Tạo **Pull Request**

---

## 📄 Giấy Phép

> 🎓 **Dự án học tập & nghiên cứu**
>
> Dự án này được xây dựng với mục đích **học tập, nghiên cứu và thực hành** các công nghệ web. Không sử dụng cho mục đích thương mại. Mọi tài nguyên bên thứ ba (thư viện, API, hình ảnh) thuộc quyền sở hữu của các tác giả tương ứng.
