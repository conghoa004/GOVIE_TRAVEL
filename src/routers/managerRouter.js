const express = require("express");
const routers = express.Router();
const upload = require("../config/multerConfig");

const authMiddleware = require("../middleware/authMiddleware");

// Protect every management endpoint, including requests made directly to
// search, upload, edit and delete routes.
routers.use(authMiddleware.checkRoleAdmin);

// Xử lý tuyến đường
const managerController = require("../controllers/managerController");

// XỬ LÝ QUẢN LÝ USER
routers.get("/nguoi-dung", authMiddleware.checkRoleAdminRoot, managerController.renderViewUser); // Hiển thị giao diện trang quản lý người dùng (user)
routers.delete("/nguoi-dung", authMiddleware.checkRoleAdminRoot, managerController.delUser); // Xóa người dùng
routers.get("/nguoi-dung/edit", authMiddleware.checkRoleAdminRoot, managerController.renderViewEditUser); // Xóa người dùng
routers.put("/nguoi-dung", authMiddleware.checkRoleAdminRoot, managerController.editUser); // Chỉnh sửa người dùng
routers.get("/nguoi-dung/add", authMiddleware.checkRoleAdminRoot, managerController.renderViewAddUser); // Hiển thị trang thêm người dùng
routers.post("/nguoi-dung", authMiddleware.checkRoleAdminRoot, managerController.addUser); // Thêm người dùng
routers.post("/nguoi-dung/search", authMiddleware.checkRoleAdminRoot, managerController.searchUser); // Thêm người dùng

// XỬ LÝ QUẢN LÝ DANH MỤC
routers.get("/danh-muc", managerController.renderViewCategory); // Hiển thị giao diện trang quản lý danh mục
routers.get("/danh-muc/add", managerController.renderViewAddCategory); // Hiển thị giao diện trang thêm danh mục
routers.post("/danh-muc/add", upload.single("categoryImage"), managerController.addCategory); // Thêm danh mục danh mục
routers.delete("/danh-muc/", managerController.delCategory); // Xóa danh mục danh mục
routers.get("/danh-muc/edit", managerController.renderViewEditCategory); // Hiển thị trang chỉnh sửa
routers.post("/danh-muc/edit", upload.single("categoryImage"), managerController.editCategory); // Chỉnh sửa danh mục theo id
routers.post("/danh-muc/search", managerController.searchCategory); // Chỉnh sửa danh mục theo id

// XỬ LÝ QUẢN LÝ BÀI VIẾT
routers.get("/bai-viet", managerController.renderViewPost); // Hiển thị giao diện trang quản lý bài viết
routers.get("/bai-viet/add", managerController.renderViewAddPost); // Hiển thị giao diện trang quản lý bài viết
routers.post("/bai-viet/upload", upload.single("file"), managerController.uploadTinyMCE); // Tuyến đường upload ảnh cho TinyMCE
routers.post("/bai-viet/add", upload.single("thumbnail"), managerController.addPost); // Tuyến đường upload ảnh cho TinyMCE
routers.delete("/bai-viet", managerController.delPosts); // Tuyến đường xóa bài viết
routers.get("/bai-viet/edit", managerController.renderViewEditPost); // Tuyến đường chỉnh sửa bài viết
routers.post("/bai-viet/edit", upload.single("thumbnail"), managerController.editPost); // Tuyến đường chỉnh sửa bài viết
routers.post("/bai-viet/search", managerController.searchPost); // Tuyến đường tìm kiếm bài viết
routers.post("/bai-viet/edit-highlight", managerController.updateHotPost); // Tuyến cập nhật bài viết nổi bật

// XỬ LÝ BÌNH LUẬN
routers.get("/binh-luan", managerController.renderViewComments); // Tuyến đường binh luan

// XỬ LÝ LỊCH SỬ TRUY CẬP
routers.get("/lich-su-truy-cap", managerController.renderViewsHistory); // Tuyến đường hiển thị lich su truy cap
routers.delete("/lich-su-truy-cap", authMiddleware.checkRoleAdminRoot, managerController.delHistory); // Tuyến đường xóa lich su truy cap
routers.post("/lich-su-truy-cap/search", managerController.searchHistory); // Tuyến đường tìm kiếm lich su truy cap

// XỬ LÝ DỌN DẸP BỘ NHỚ (XÓ ẢNH TRONG UPLOADS)
routers.post("/don-dep-bo-nho", managerController.cleanUploads);

module.exports = routers;
