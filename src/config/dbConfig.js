require('dotenv').config();
const mysql = require('mysql2');

// Tạo pool kết nối đến MySQL
const db = mysql.createPool({
  host: process.env.DB_HOST,  // Địa chỉ của server MySQL
  user: process.env.DB_USERNAME,       // Tên người dùng
  password: process.env.DB_PASSWORD, // Mật khẩu của người dùng
  database: process.env.DB_DATABASE, // Tên cơ sở dữ liệu bạn muốn kết nối
  charset: 'utf8mb4',
  multipleStatements: true, // bắt buộc để chạy nhiều câu truy vấn trong 1 lần
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Kiểm tra kết nối
db.getConnection((err, connection) => {
  if (err) {
    console.error('Lỗi kết nối MySQL:', err);
    return;
  }
  console.log('Kết nối MySQL thành công!');
  connection.release();
});

module.exports = db;