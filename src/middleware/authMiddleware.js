require("dotenv").config();

// Xác thực người dùng
const authMiddleware = {
    // Kiểm tra đăng nhập
    checkLogin: (req, res, next) => {
        if (!req.session.user) {
            // Chuyển về trang User
            return res.redirect("/");
        }
        
        next();
    },

    // Kiểm tra quyền Admin
    checkRoleAdmin: (req, res, next) => {
        if (!req.session.user || req.session.user.Role != "admin") {
            // Chuyển về trang User
            return res.redirect("/404");
        }
        next();
    },

    // Kiểm tra quyền Admin (ROOT)
    checkRoleAdminRoot: (req, res, next) => {
        if (!req.session.user || req.session.user.Role != "admin" || req.session.user.Email != process.env.ACCOUNT_ROOT) {
            // Chuyển về trang User
            return res.redirect("/admin");
        }
        next();
    },
}

module.exports = authMiddleware;
