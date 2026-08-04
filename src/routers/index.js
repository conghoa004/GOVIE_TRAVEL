// Middleware kiểm tra quyền Admin của người dùng
const authMiddleware = require("../middleware/authMiddleware");

// Thành phần routers xử lý chính
function routers(app) {

    // Middleware truyền danh mục đến toàn bộ Views
    const managerModel = require("../models/managerModel");
    app.use(async (req, res, next) => {
        try {
            res.locals.categories = await managerModel.getCategory(); // Lấy danh mục từ DB
            next();
        } catch (error) {
            console.error("Lỗi khi lấy categories:", error);
            res.locals.categories = []; // Nếu lỗi, gán mảng rỗng để tránh crash
            next();
        }
    });   

    // Tuyến đường (Home User, About, Contact, Guide, Policy, Home Admin)
    const visitMiddleware = require("../middleware/visitMiddleware"); // Cập nhật trạng thái vistit trong DB
    const siteRouter = require("../routers/siteRouter");
    app.use("/",visitMiddleware.updateVisit, siteRouter); // Tuyến đường trang chủ (User)

    // Tuyến đường trang danh mục
    const categoriesRouter = require('../routers/categoriesRouter');
    app.use('/danh-muc', categoriesRouter);

    // Tuyến đường trang bài viết
    const postRouter = require('../routers/postRouter');
    app.use('/bai-viet', postRouter);

    // Tuyến đường xử lý auth (Đăng nhập, đăng xuất, quên mật khẩu, gửi lại mật khẩu...)
    const authRouter = require("../routers/authRouter");
    app.use("/auth", authRouter);

    // Tuyến đường trang chủ Admin
    const homeAdminRouter = require("../routers/homeAdminRouter");
    app.use("/admin", authMiddleware.checkRoleAdmin, homeAdminRouter);

    // Tuyến đường xử lý Manager (Admin) => Chặn những người dùng user truy cập
    const managerRouter = require("./managerRouter");
    app.use("/admin/quan-ly", authMiddleware.checkRoleAdmin, managerRouter);

    // Tuyến đường xử lý comment
    const commentRouter = require("./commentRouter");
    app.use("/comment", commentRouter);

    // Tuyến đường xử lý like
    const likeRouter = require("./likeRouter");
    app.use("/like", likeRouter);

    // Tuyến đường xử lý bookmark
    const bookmarkRouter = require("./bookmarkRouter");
    app.use("/bookmark", bookmarkRouter);

    // Tuyến đường xử lý visit
    const visitRouter = require("./visitRouter");
    app.use("/visit", visitRouter);

    // Tuyến đường xử lý infoUser
    const infoUserRouter = require("./infoUserRouter");
    app.use("/info-user", infoUserRouter);

    // Tuyến đường Gemini
    const geminiRouter = require("./geminiRouter");
    app.use("/gemini", geminiRouter);

    // Middleware xử lý lỗi 404 (Trang không tồn tại) => Đặt cuối cùng
    app.use((req, res, next) => {
        res.status(404).render("partials/404");
    }); 
}

module.exports = routers
