// Thêm thư viện Express
const express = require('express');
const app = express();

// Cấu hình express-session và Redis
const { sessionMiddleware, getAllSessions } = require("./src/config/sessionConfig")
app.use(sessionMiddleware);

// Cấu hình sử dung Google Auth (Đăng nhập bằng Google)
const { initPassport } = require("./src/config/googleAuthConfig")
initPassport(app);

// Middleware để đính kèm session vào mọi view
app.use((req, res, next) => {
  // console.log(req.session)
  res.locals.session = req.session;  // Gắn session vào res.locals
  next();
});

// Middleware để xử lý dữ liệu từ form (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));

// Middleware để xử lý dữ liệu JSON (application/json)
app.use(express.json());

// Thêm thư viện morgan để hiển thị log
const morgan = require('morgan');
app.use(morgan('dev'));

// Cấu hình EJS
const path = require('path');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

// Cấu hình thư mục tĩnh để phục vụ file upload (nếu cần truy cập file sau khi upload)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Cấu hình Express để phục vụ file tĩnh từ thư mục 'public'
app.use(express.static(path.join(__dirname, 'src/public')));

// Port server sẽ chạy
const PORT = 3000;

// Sử dụng routers 
routers = require('./src/routers/index')
routers(app)

// Khởi động server
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
