const commentModel = require('../models/commentModels');

const commentController = {
    // Thêm mới 1 comment chính
    addComment: async (req, res) => {
        try {
            const { content, postID } = req.body;

            // Lấy thông tin user từ session
            const userId = req.session.user ? req.session.user.ID : null;

            if (!userId) {
                return res.status(401).json({ error: 'Bạn cần đăng nhập để thực hiện chức năng này.' });
            }

            // Thêm comment vào db
            const result = await commentModel.addComment(userId, content, postID);

            if (result) {
                return res.json({success: 'Bình luận của bạn đã được gửi.'});
            }
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Đã có lỗi xảy ra, vui lòng thử lại sau.' });

        }
    },

    // Xóa 1 comment chính
    deleteMainComment: async (req, res) => {
        try {
            const { id } = req.body;

            // Lấy thông tin user từ session
            const userId = req.session.user ? req.session.user.ID : null;

            if (!userId) {
                return res.status(401).json({ error: 'Bạn cần đăng nhập để thực hiện chức năng này.' });
            }

            // Xóa comment trong db bằng quyền admin
            if(req.session.user.Role === 'admin') {
                const result = await commentModel.deleteMainCommentByAdmin(id);
                if (result) {
                    return res.json({success: 'Bình luận đã được xóa.'});
                }
            }

            // Xóa comment trong db
            const result = await commentModel.deleteMainComment(userId, id);

            if (result) {
                return res.json({success: 'Bình luận của bạn đã được xóa.'});
            }
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Đã có lỗi xảy ra, vui lòng thử lại sau.' });

        }
    },

    // Xóa 1 comment phụ
    deleteReply: async (req, res) => {
        try {
            const { id } = req.body;

            // Lấy thông tin user từ session
            const userId = req.session.user ? req.session.user.ID : null;

            if (!userId) {
                return res.status(401).json({ error: 'Bạn cần đăng nhập để thực hiện chức năng này.' });
            }

            // Xóa comment trong db bằng quyền admin
            if(req.session.user.Role === 'admin') {
                const result = await commentModel.deleteReplyByAdmin(id);
                if (result) {
                    return res.json({success: 'Bình luận đã được xóa.'});
                }
            }

            // Xóa comment trong db
            const result = await commentModel.deleteReply(userId, id);

            if (result) {
                return res.json({success: 'Bình luận của bạn đã được xóa.'});
            }
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Đã có lỗi xảy ra, vui lòng thử lại sau.' });

        }
    },

    // Cập nhật 1 comment chính
    putMainComment: async (req, res) => {
        try {
            const { id, content } = req.body;

            // Lấy thông tin user từ session
            const userId = req.session.user ? req.session.user.ID : null;

            if (!userId) {
                return res.status(401).json({ error: 'Bạn cần đăng nhập để thực hiện chức năng này.' });
            }

            // Cập nhật comment trong db
            const result = await commentModel.putMainComment(userId, id, content);

            if (result) {
                return res.json({success: 'Bình luận của bạn đã được cập nhật.'});
            }
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Đã có lỗi xảy ra, vui lòng thử lại sau.' });

        }
    },

    // Cập nhật 1 comment phụ
    putReply: async (req, res) => {
        try {
            const { id, content } = req.body;

            // Lấy thông tin user từ session
            const userId = req.session.user ? req.session.user.ID : null;

            if (!userId) {
                return res.status(401).json({ error: 'Bạn cần đăng nhập để thực hiện chức năng này.' });
            }

            // Cập nhật comment trong db
            const result = await commentModel.putReply(userId, id, content);

            if (result) {
                return res.json({success: 'Bình luận của bạn đã được cập nhật.'});
            }
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Đã có lỗi xảy ra, vui lòng thử lại sau.' });

        }
    },

    // Thêm mới 1 comment phụ
    addReply: async (req, res) => {
        try {
            // Kiểm tra người dùng có đăng nhập chưa
            if (!req.session.user) {
                return res.status(401).json({ error: "Vui lòng đăng nhập" });
            }

            const { commentId, content } = req.body;

            // Lấy thông tin user từ session
            const userId = req.session.user ? req.session.user.ID : null;

            if (!userId) {
                return res.status(401).json({ error: 'Bạn cần đăng nhập để thực hiện chức năng này.' });
            }

            // Thêm comment vào db
            const result = await commentModel.addReply(userId, content, commentId);

            if (result) {
                return res.json({success: 'Bình luận của bạn đã được gửi.'});
            }
        } catch (error) {
            console.log(error);
            res.status(500).json({ error: 'Đã có lỗi xảy ra, vui lòng thử lại sau.' });

        }
    }
}

module.exports = commentController;