const bookmarkModel = require('../models/bookmarkModel');
const postModel = require('../models/postModel');

const bookmarkController = {
    addBookmark: async (req, res) => {
        try {
            // Kiểm tra người dùng
            if (!req.session.user) {
                return res.status(401).json({ error: "Vui lòng đăng nhập" });
            }

            const userId = req.session.user.ID;
            const { postID } = req.body;

            const result = await bookmarkModel.addBookmark(userId, postID);

            return res.status(200).json({ success: result });
        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Lấy tất cả bài viết đã lưu
    getSavedPosts: async (req, res) => {
        try {

            // Kiểm tra người dùng
            if (!req.session.user) {
                return res.render('partials/404');
            }

            // Biến lưu trữ
            let savedPosts = null;
            let hotPosts = null;

            const userId = req.session.user.ID; // Lấy id người dùng
            
            if (req.session.user.Role == "admin") {
                savedPosts = await postModel.getSavedPostsForAdmin(userId); // Lấy tất cả bài viết đã lưu cho Admin
                hotPosts = await postModel.getHotPostForAdmin(); // Lấy các bài viết nổi bật cho Admin
            } else {
                savedPosts = await postModel.getSavedPosts(userId); // Lấy tất cả bài viết đã lưu
                hotPosts = await postModel.getHotPost(); // Lấy các bài viết nổi bật
            }

            // Trả về view và dữ liệu
            return res.render('user/post_saved', {
                posts: savedPosts,
                hotPosts: hotPosts
            });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },
}

module.exports = bookmarkController;