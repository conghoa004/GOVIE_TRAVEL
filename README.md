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
  <a href="README.vi.md">🇻🇳 Tiếng Việt</a> · <strong>en English</strong>
</p>

# 🌍 GoVie — Travel Blog & AI Assistant Platform

**GoVie** is a travel blog and social platform for sharing travel experiences across Vietnam, powered by an AI assistant. Built on **Node.js (Express)** following the **MVC** architecture, it uses **EJS** for server-side rendering, **MySQL 8** for data storage, **Redis 7** for distributed session management, and integrates **Google Gemini AI (2.0 Flash)** — providing SEO-optimized content generation and real-time travel consultation for users.

---

## 📑 Table of Contents

- [Key Features](#-key-features)
- [Tech Stack](#%EF%B8%8F-tech-stack)
- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Key Features

### 👤 User Site

| Feature | Description |
|---|---|
| **Registration & Login** | Sign up with local account (OTP verification via Email) or quick sign-in with **Google OAuth 2.0**. |
| **Post Interactions** | 👍 Like, 🔖 Bookmark, 💬 Comment & nested Reply threads. |
| **Gemini AI Chatbot** | Real-time travel advisor — suggests destinations, budgets, and itineraries based on system data, with direct links to relevant articles. |
| **Visit Tracking** | Automatically records unique visitor counts (renewed every 30 minutes) for traffic measurement. |
| **Profile Management** | View and edit personal information, avatar. |
| **Saved / Liked Posts** | Browse previously bookmarked or liked articles. |
| **Info Pages** | About, Contact, Privacy Policy, User Guide. |

### 🛡️ Admin Panel

| Feature | Description |
|---|---|
| **Analytics Dashboard** | Charts for page views, member interactions, category distribution (pie chart), and traffic over time. |
| **Category & Post Management** | Full CRUD — create, edit, delete, toggle `public`/`private` status. |
| **Gemini AI Generator** | Auto-generate SEO-optimized articles: structured HTML formatting, tabular itineraries, embedded Google Maps iframes. |
| **User Management** | Add/edit/ban accounts — the system immediately destroys Redis sessions to force instant logout. |
| **Comment Moderation** | Review and delete comments and replies system-wide. |
| **Storage Cleanup** | Scan and remove orphaned images in `uploads/` no longer referenced by any post or category. |
| **Audit Logs** | Full logging of all critical admin actions for monitoring and accountability. |

---

## 🛠️ Tech Stack

| Layer | Technology | Role |
|---|---|---|
| **Runtime** | Node.js 22 | Server-side JavaScript runtime |
| **Framework** | Express 4 | Server-side web framework |
| **Template Engine** | EJS | Server-side rendering (SSR) |
| **Database** | MySQL 8 (`mysql2`) | Relational data storage |
| **Session Store** | Redis 7 (`ioredis`, `connect-redis`) | Distributed session management |
| **AI** | Google Gemini 2.0 Flash (`@google/generative-ai`) | Chatbot & auto content generation |
| **Authentication** | Passport.js, Google OAuth 2.0 | Multi-channel user authentication |
| **Email** | Nodemailer | OTP verification emails |
| **File Upload** | Multer | Image upload & management |
| **Security** | bcrypt, crypto | Password hashing, token generation |
| **Logging** | Morgan | HTTP request logging |
| **Containerization** | Docker, Docker Compose | Deploy MySQL, Redis, phpMyAdmin, RedisInsight |
| **Dev Tools** | Nodemon | Hot-reload during development |

---

## 🏗 Architecture

The project follows the **MVC (Model – View – Controller)** pattern:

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
                │   URL Routing → Ctrl      │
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

## 📋 Prerequisites

### Option 1 — Docker (Recommended)

Only requires:

- **Docker Desktop** (includes Docker Compose)
- **Git**

> The entire stack (Node.js, MySQL, Redis) runs in containers — no additional installations needed.

### Option 2 — Local Development

- **Node.js** >= 18 (v22 recommended)
- **Docker & Docker Compose** (for MySQL, Redis, and admin tools)
- **Git**

---

## 🚀 Getting Started

### Step 1 — Clone the repository

```bash
git clone <repository-url>
cd GOVIE
```

### Step 2 — Configure environment variables

```bash
cp .env-copy .env
```

Open `.env` and fill in the required values (see [Environment Variables](#-environment-variables)).

### Step 3 — Launch

#### 🐳 Docker (Recommended — single command)

```bash
docker compose up -d --build
```

> This builds the Node.js app, initializes MySQL, Redis, and all supporting services. The database is automatically imported from `database.sql`.

#### 💻 Local Development

```bash
# Start MySQL, Redis, and admin tools
docker compose up -d db redis phpmyadmin redisinsight

# Install dependencies
npm install

# Run in dev mode (hot-reload)
npm run dev

# Or run in production mode
npm start
```

### Step 4 — Access services

Once running, services are available at:

| Service | Address | Notes |
|---|---|---|
| 🌐 **GoVie App** | http://localhost:3000 | Main application |
| 🗄️ **MySQL Server** | `localhost:3306` | User: `root` / Pass: see `.env` |
| 📊 **phpMyAdmin** | http://localhost:8081 | MySQL web management |
| ⚡ **Redis Server** | `localhost:6379` | Session store |
| 🔍 **RedisInsight** | http://localhost:5540 | Redis web management |

### Step 5 — Initialize the database

> **Note:** When using Docker, `database.sql` is automatically mounted into the MySQL container. The `travel_db` database will be created and populated on first startup.

If manual import is needed:

```bash
# Import via Docker CLI
docker exec -i govie-db-1 mysql -u root -p123456 travel_db < database.sql
```

Or access [phpMyAdmin](http://localhost:8081), select the `travel_db` database, and import the SQL file.

### Step 6 — Create an Admin account

There are **2 ways** to get Admin privileges:

1. **Root Account:** Register with an email matching the `ACCOUNT_ROOT` value in `.env` → automatically granted Super Admin rights.
2. **Manual:** Register a regular account → access [phpMyAdmin](http://localhost:8081) → open the `users` table → change the `Role` column to `admin`.

---

## 📁 Project Structure

```
GOVIE/
├── app.js                      # 🚀 Entry point — Express server initialization
├── package.json                # 📦 Dependencies & scripts
├── Dockerfile                  # 🐳 Docker image (Node.js 22)
├── docker-compose.yml          # 🐳 Orchestration: App, MySQL, Redis, phpMyAdmin, RedisInsight
├── database.sql                # 🗄️ SQL schema (auto-imported on first Docker init)
├── nodemon.json                # ⚙️ Nodemon config (watches js, css, ejs, json)
├── .env                        # 🔐 Environment variables (do not commit to Git)
├── uploads/                    # 📸 Uploaded images (posts, categories, avatars)
│
└── src/
    ├── config/                 # ⚙️ System configuration
    │   ├── dbConfig.js         #    MySQL connection pool
    │   ├── sessionConfig.js    #    Session + Redis store
    │   ├── googleAuthConfig.js #    Passport Google OAuth 2.0
    │   ├── geminiConfig.js     #    Google Gemini AI (2.0 Flash)
    │   ├── mailConfig.js       #    Nodemailer (OTP emails)
    │   └── multerConfig.js     #    File upload (Multer)
    │
    ├── routers/                # 🛣️ Route definitions (13 files)
    │   ├── index.js            #    Main router — registers all routes
    │   ├── siteRouter.js       #    Homepage, categories, about, contact, ...
    │   ├── authRouter.js       #    Register, login, OTP, Google OAuth
    │   ├── postRouter.js       #    Post detail page
    │   ├── categoriesRouter.js #    Travel categories
    │   ├── commentRouter.js    #    Comments & replies
    │   ├── likeRouter.js       #    Post likes
    │   ├── bookmarkRouter.js   #    Post bookmarks
    │   ├── geminiRouter.js     #    Gemini chatbot API & AI generator
    │   ├── infoUserRouter.js   #    User profile
    │   ├── visitRouter.js      #    Visit tracking
    │   ├── homeAdminRouter.js  #    Admin dashboard
    │   └── managerRouter.js    #    Admin CRUD (posts, categories, users, logs)
    │
    ├── controllers/            # 🧠 Business logic (12 files)
    │   ├── siteController.js   #    Render homepage, category pages
    │   ├── authController.js   #    Register, login, OTP, Google Auth
    │   ├── postController.js   #    Fetch & display posts
    │   ├── categoriesController.js #  Fetch categories
    │   ├── commentController.js #   Comment CRUD
    │   ├── likeController.js   #    Toggle like
    │   ├── bookmarkController.js #  Toggle bookmark
    │   ├── geminiController.js #    Chat & AI content generation
    │   ├── infoUserController.js #  Update profile
    │   ├── visitController.js  #    Record visits
    │   ├── homeAdminController.js # Admin dashboard stats
    │   └── managerController.js #   All admin CRUD operations
    │
    ├── models/                 # 🗃️ Database queries (11 files)
    │   ├── homeModel.js        #    Homepage queries (posts, categories, stats)
    │   ├── authModel.js        #    User queries (register, auth)
    │   ├── postModel.js        #    Post queries (CRUD, search)
    │   ├── categoriesModel.js  #    Category queries
    │   ├── commentModels.js    #    Comment & reply queries
    │   ├── likeModel.js        #    Like queries
    │   ├── bookmarkModel.js    #    Bookmark queries
    │   ├── geminiModel.js      #    AI context data queries
    │   ├── infoUserModel.js    #    User profile queries
    │   ├── visitModel.js       #    Visit statistics queries
    │   └── managerModel.js     #    Admin queries (all tables)
    │
    ├── middleware/              # 🔒 Middleware (2 files)
    │   ├── authMiddleware.js   #    Access control (user/admin roles)
    │   └── visitMiddleware.js  #    Automatic visit recording
    │
    ├── validation/             # ✅ Input validation (2 files)
    │   ├── userValidate.js     #    User data validation
    │   └── categoryValidate.js #    Category data validation
    │
    ├── views/                  # 🎨 EJS Templates
    │   ├── partials/           #    12 shared components
    │   │   ├── header.ejs      #      Main header (navigation, search)
    │   │   ├── header_admin.ejs #     Admin panel header
    │   │   ├── footer.ejs      #      Footer
    │   │   ├── content.ejs     #      Homepage content block
    │   │   ├── slider.ejs      #      Image slider
    │   │   ├── chatbot.ejs     #      Gemini chatbot UI
    │   │   ├── auth.ejs        #      Login/register forms
    │   │   ├── account.ejs     #      Account menu
    │   │   ├── notification.ejs #     System notifications
    │   │   ├── message_box.ejs #      Confirmation dialogs
    │   │   ├── blocked.ejs     #      Blocked account page
    │   │   └── 404.ejs         #      404 Not Found page
    │   │
    │   ├── user/               #    10 user-facing pages
    │   │   ├── home.ejs        #      Homepage
    │   │   ├── post.ejs        #      Post detail
    │   │   ├── categories.ejs  #      Travel categories
    │   │   ├── about.ejs       #      About page
    │   │   ├── contact.ejs     #      Contact page
    │   │   ├── policy.ejs      #      Privacy policy
    │   │   ├── guide.ejs       #      User guide
    │   │   ├── info_user.ejs   #      User profile
    │   │   ├── post_liked.ejs  #      Liked posts
    │   │   └── post_saved.ejs  #      Saved posts
    │   │
    │   └── admin/              #    12 admin pages
    │       ├── home_admin.ejs      #  Analytics dashboard
    │       ├── manager_post.ejs    #  Post management
    │       ├── manager_category.ejs # Category management
    │       ├── manager_user.ejs    #  User management
    │       ├── manager_comments.ejs # Comment moderation
    │       ├── manager_history.ejs #  Audit logs
    │       ├── add_posts.ejs       #  Add post (+ AI Generator)
    │       ├── edit_post.ejs       #  Edit post
    │       ├── add_category.ejs    #  Add category
    │       ├── edit_category.ejs   #  Edit category
    │       ├── add_user.ejs        #  Add user
    │       └── edit_user.ejs       #  Edit user
    │
    └── public/                 # 📂 Static assets
        ├── css/style.css       #    Main stylesheet
        ├── js/                 #    22 client-side JS files
        │   ├── auth.js         #      Login/register form handling
        │   ├── chatbot.js      #      Gemini chatbot interface
        │   ├── header.js       #      Navigation & search
        │   ├── header_admin.js #      Admin header interactions
        │   ├── post.js         #      Like, bookmark, comment
        │   ├── post_liked.js   #      Liked posts page
        │   ├── post_saved.js   #      Saved posts page
        │   ├── contact.js      #      Contact page
        │   ├── footer.js       #      Footer interactions
        │   ├── info_user.js    #      Profile editing
        │   ├── home_admin.js   #      Dashboard charts (Chart.js)
        │   ├── add_post.js     #      Add post form + AI generator
        │   ├── edit_post.js    #      Edit post form
        │   ├── add_category.js #      Add category form
        │   ├── edit_category.js #     Edit category form
        │   ├── add_user.js     #      Add user form
        │   ├── edit_user.js    #      Edit user form
        │   ├── manager_posts.js #     Post management table
        │   ├── manager_category.js #  Category management table
        │   ├── manager_user.js #      User management table
        │   ├── manager_comments.js #  Comment management table
        │   ├── manager_history.js #   Audit log table
        │   └── validation/     #      Client-side validation scripts
        │
        └── img/                #    Static images (icons, placeholders)
```

---

## 🗄 Database Schema

The system uses **10 tables** in MySQL with foreign key relationships:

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

### Relationship Summary

| Table | Description | Relationships |
|---|---|---|
| `users` | User information | 1:N → posts, comments, replies, likes, bookmarks |
| `categories` | Travel categories | 1:N → posts |
| `posts` | Travel articles | N:1 ← users, categories · 1:N → comments, likes, bookmarks, views |
| `comments` | Post comments | N:1 ← users, posts · 1:N → replies |
| `replies` | Comment replies | N:1 ← users, comments |
| `likes` | Post likes | N:1 ← users, posts |
| `bookmarks` | Saved posts | N:1 ← users, posts |
| `views` | Post view counts | N:1 ← posts |
| `visits` | Daily traffic statistics | Standalone |
| `historys` | Admin action audit logs | N:1 ← users |

---

## 🔐 Environment Variables

Create a `.env` file in the project root (copy from `.env-copy`):

### Basic Configuration

| Variable | Description | Example |
|---|---|---|
| `SESSION_KEY` | Secret key for session cookie encryption | `my_secret_key_123` |
| `DOMAIN` | Application domain | `http://localhost:3000/` |
| `ACCOUNT_ROOT` | Super Admin email address | `admin@gmail.com` |

### Database & Cache

| Variable | Description | Example |
|---|---|---|
| `DB_HOST` | MySQL host | `db` (Docker) or `localhost` |
| `DB_USERNAME` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `123456` |
| `DB_DATABASE` | Database name | `travel_db` |
| `URL_REDIS` | Redis connection string | `redis://default:password@redis:6379` |

### External Services

| Variable | Description | Example |
|---|---|---|
| `API_GEMINI` | Google Gemini API Key | `AIza...` |
| `APP_PASSWORD` | Gmail App Password | `xxxx xxxx xxxx xxxx` |
| `MAIL_FROM` | Email address for sending OTP | `your-email@gmail.com` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | `xxxxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | `GOCSPX-xxxxx` |
| `GOOGLE_CALLBACK_URL` | OAuth callback URL | `http://localhost:3000/auth/google/callback` |

> ⚠️ **Important:** Never commit the `.env` file to Git. Make sure `.env` is listed in `.gitignore`.

---

## 📡 API Endpoints

### 🌐 Public Pages (User Site)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Homepage |
| `GET` | `/danh-muc?id=:id` | View posts by category |
| `GET` | `/bai-viet?id=:id` | Post detail |
| `GET` | `/gioi-thieu` | About page |
| `GET` | `/lien-he` | Contact page |
| `GET` | `/chinh-sach` | Privacy policy |
| `GET` | `/huong-dan` | User guide |

### 🔐 Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register new account |
| `POST` | `/auth/login` | Login |
| `GET` | `/auth/logout` | Logout |
| `POST` | `/auth/send-otp` | Send OTP via email |
| `POST` | `/auth/verify-otp` | Verify OTP code |
| `GET` | `/auth/google` | Google sign-in |
| `GET` | `/auth/google/callback` | Google OAuth callback |

### 💬 Interactions

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/comment/add` | Add a comment |
| `POST` | `/comment/reply` | Reply to a comment |
| `POST` | `/like/toggle` | Toggle post like |
| `POST` | `/bookmark/toggle` | Toggle post bookmark |
| `POST` | `/gemini/chat` | Send message to Gemini Chatbot |

### 👤 User

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/info-user` | View profile |
| `POST` | `/info-user/update` | Update profile |
| `GET` | `/bai-viet-da-luu` | Bookmarked posts |
| `GET` | `/bai-viet-da-thich` | Liked posts |

### 🛡️ Admin (requires `admin` role)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/admin` | Analytics dashboard |
| `GET/POST` | `/admin/manager/posts/*` | Post CRUD |
| `GET/POST` | `/admin/manager/categories/*` | Category CRUD |
| `GET/POST` | `/admin/manager/users/*` | User management |
| `GET` | `/admin/manager/comments` | Comment moderation |
| `GET` | `/admin/manager/history` | Audit logs |
| `POST` | `/gemini/generate` | AI article generation |

---

## 🧪 Scripts

| Command | Description |
|---|---|
| `npm start` | Run production (`node app.js`) |
| `npm run dev` | Run development with hot-reload (`nodemon --watch . --ext js,css,ejs,json`) |
| `docker compose up -d --build` | Build & launch entire stack via Docker |
| `docker compose down` | Stop all containers |
| `docker compose logs -f app` | View real-time app logs |

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork** this repository
2. Create a new branch: `git checkout -b feature/feature-name`
3. Commit your changes: `git commit -m "Add new feature"`
4. Push to the branch: `git push origin feature/feature-name`
5. Open a **Pull Request**

---

## 📄 License

> 🎓 **Academic & Research Project**
>
> This project was built for **educational, research, and practice** purposes in web technologies. Not intended for commercial use. All third-party resources (libraries, APIs, images) belong to their respective owners.
