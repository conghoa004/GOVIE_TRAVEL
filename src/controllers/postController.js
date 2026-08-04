const postModel = require("../models/postModel");
const likeModel = require('../models/likeModel');
const commentModel = require('../models/commentModels');
const bookmarkModel = require('../models/bookmarkModel');

const postController = {
    // Hiển thị bài viết cụ thể
    renderArticle: async (req, res) => {
        try {
            const id = req.query.id; // Lấy id từ URL id của bài viết

            // Nếu người dùng đăng nhập, cập nhật view
            if (req.session.user) {
                if (req.session.user.history !== id) {
                    const updateView = await postModel.updateView(id);
                    if (!updateView) {
                        return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
                    }
                    req.session.user.history = id;
                }
            } else {
                // Nếu người dùng chưa đăng nhập, cập nhật view theo session history (lịch sử xem bài viết)
                if (req.session.history !== id) {
                    const updateView = await postModel.updateView(id);
                    if (!updateView) {
                        return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
                    }
                }

                req.session.history = id;
            }

            // Kiểm tra người dùng
            let post = null;
            let relatedPosts = null;

            if (req.session.user && req.session.user.Role == "admin") {
                post = await postModel.getAnyPostForAdmin(id); // Lấy bài viết tương ứng với id
                relatedPosts = await postModel.getRelatedPostForAdmin(post.ID, post.CategoryID); // Lấy bài viết liên quan cho Admin
            } else {
                post = await postModel.getAnyPost(id); // Lấy bài viết tương ứng với id
                relatedPosts = await postModel.getRelatedPost(post.ID, post.CategoryID); // Lấy bài viết liên quan
            }

            const comments = await commentModel.getCommentsByPostId(post.ID); // Lấy tất cả bình luận của bài viết

            let isLike = false;
            let isBookmarked = false;

            // Nếu người dùng đã đăng nhập, kiểm tra đã like và lưu bài viết chưa
            if (req.session.user) {
                isLike = await likeModel.checkLike(post.ID, req.session.user.ID); // Kiểm tra đã like chưa
                isBookmarked = await bookmarkModel.checkBookmark(req.session.user.ID, post.ID); // Kiểm tra đã lưu chưa
            }

            // Trả về view và dữ liệu
            res.render('user/post', {
                post: post,
                relatedPosts: relatedPosts,
                comments: comments,
                isLike: isLike,
                isBookmarked: isBookmarked
            });

        } catch (error) {
            console.error(error);
            return res.render('partials/404');
        }
    },

    // Tìm kiếm bài viết
    searchPost: async (req, res) => {
        try {
            const key = req.body.key; // Lý tìm kiếm
            const province = req.body.province; // Tìm kiếm theo tỉnh

            // Biến lưu tữ
            let result = null;

            // Kiểm tra người dùng
            if (req.session.user && req.session.user.Role == "admin") {
                result = await postModel.searchPostForAdmin(key, province); // Lý tìm kiếm bài viết cho Admin
            } else {
                result = await postModel.searchPost(key, province); // Lý tìm kiếm bài viết
            }

            // Trả về view và dữ liệu
            return res.status(200).json({ result: result, message: "Tìm kiếm bài viết!" });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },
}

module.exports = postController;