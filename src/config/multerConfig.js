const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Hàm kiểm tra file hợp lệ (chỉ nhận ảnh)
const fileFilter = (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG, WEBP, and GIF files are allowed!"), false);
    }
};

// Cấu hình lưu file theo loại ảnh
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let folder = 'uploads/'; // Mặc định
        cb(null, folder);
    },
    filename: (req, file, cb) => {
        const fileExt = path.extname(file.originalname); // Lấy phần mở rộng
        cb(null, Date.now() + fileExt); // Tạo tên file tránh trùng
    }
});

// Khởi tạo multer với cấu hình
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 20 * 1024 * 1024 } // Giới hạn 20MB
});

module.exports = upload;