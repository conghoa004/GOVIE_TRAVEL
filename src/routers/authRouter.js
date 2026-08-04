const express = require("express")
const routers = express.Router()
const authController = require("../controllers/authController")
const { passport } = require("../config/googleAuthConfig")

// Tuyến đường login
routers.post("/login", authController.login)

// Route đăng nhập với Google
routers.get("/google", passport.authenticate("google", { scope: ["profile", "email"], prompt: "select_account"}));

// Google callback
routers.get("/google/callback", passport.authenticate("google", { failureRedirect: "/" }),
    // Code xử lý lưu vào phiên đăng nhập người dùng
    authController.loginGoogle
);

// Tuyến đường đăng xuất
routers.get("/logout", authController.logout)

// Tuyến đường đăng ký
routers.post("/register", authController.register)

// Tuyến đường nhập mã xác nhận
routers.post("/verify", authController.verify)

// Tuyến đường gửi lại mã xác nhận cho đăng ký và quyên mật khẩu
routers.get("/verify", authController.resendCode)

// Tuyến đường quên mật khẩu
routers.post("/forgot-password", authController.forgotPassword)

// Tuyến đường đổi mật khẩu
routers.post("/change-password", authController.changePassword)

module.exports = routers