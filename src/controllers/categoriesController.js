const categoriesModel = require('../models/categoriesModel');
const postModel = require('../models/postModel');

const categoriesController = {
    // Hiển thị tất cả bài viết của danh mục
    renderCategories: async (req, res) => {
        try {
            const id = req.query.id; // Lấy id từ URL

            // Biến lưu trữ thông tin bài viết
            let posts = null;
            let hotPosts = null;

            // Kiểm tra người dùng

            if (req.session.user && req.session.user.Role == "admin") {
                posts = await categoriesModel.getAllPostOfCategoryForAdmin(id); // Lấy tất cả bài viết của danh mục
                hotPosts = await postModel.getHotPostForAdmin(); // Lấy bài viết nổi bật dành cho Admin
            } else {
                posts = await categoriesModel.getAllPostOfCategory(id); // Lấy tất cả bài viết của danh mục
                hotPosts = await postModel.getHotPost(); // Lấy bài viết nổi bật
            }

            res.render('user/categories', { posts: posts || [], hotPosts: hotPosts || [] });
        } catch (error) {
            console.error("Lỗi khi lấy categories:", error);
            res.render('user/categories', { posts: [], hotPosts: [] });
        }
    },
}

module.exports = categoriesController;