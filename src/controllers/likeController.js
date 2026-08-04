const likeModel = require('../models/likeModel');
const postModel = require('../models/postModel');

const likeController = {
    // Xử lý like bài viết
    handleLike: async function(req, res) {
        try {
            // Kiểm tra người dùng
            if (!req.session.user) {
                return res.status(401).json({ error: "Vui lòng đăng nhập" });
            }

            const { postID } = req.body;

            const like = await likeModel.handleLike(postID, req.session.user.ID);

            res.json({success: like});
        } catch (error) {
            console.error("Lỗi khi like bài viết:", error);
            res.status(500).json({ error: "Lỗi khi like bài viết" });
        }
    },

    // Hiển thị tất cá bài viết của người dùng đã like
    getLikedPosts: async (req, res) => {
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
                savedPosts = await postModel.getLikedPostsForAdmin(userId); // Lấy tất cả bài viết đã like cho Admin
                hotPosts = await postModel.getHotPostForAdmin(); // Lấy các bài viết nổi bật cho Admin (Slider)
            } else {
                savedPosts = await postModel.getLikedPosts(userId); // Lấy tất cả bài viết đã like
                hotPosts = await postModel.getHotPost(); // Lấy các bài viết nổi bật (Slider)
            }

            // Trả về view và dữ liệu
            return res.render('user/post_liked', {
                posts: savedPosts,
                hotPosts: hotPosts
            });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },
}

module.exports = likeController;