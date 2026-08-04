const db = require("../config/dbConfig");

const commentModel = {
    // Lấy tất cả bình luận của bài viết
    getCommentsByPostId: async (postId) => {
        try {
            const comments = await new Promise((resolve, reject) => {
                db.query(
                    `SELECT c.ID, c.UserID, c.Content, c.CreateAt, c.UpdateAt, c.PostID, u.FullName, u.Role, u.Avatar
                    FROM comments AS c 
                    JOIN users AS u ON u.ID = c.UserID 
                    WHERE c.PostID = ? 
                    ORDER BY c.CreateAt DESC`,
                    [postId],
                    (err, results) => {
                        if (err) return reject(err);
                        resolve(results);
                    }
                );
            });

            // Lấy tất cả các reply của từng comment
            for (let comment of comments) {
                const replies = await new Promise((resolve, reject) => {
                    db.query(
                        "SELECT r.ID, r.CommentID, r.UserID, r.Content, r.CreatedAt, r.UpdatedAt, u.FullName, u.Role, u.Avatar FROM replies as r, users as u WHERE r.CommentID = ? AND r.UserID = u.ID",
                        [comment.ID],
                        (err, results) => {
                            if (err) return reject(err);
                            resolve(results);
                        }
                    );
                });
                comment.Replies = replies;
            }

            return comments;
        } catch (error) {
            throw error;
        }
    },

    // Thêm mới 1 comment chính
    addComment: async (userId, content, postID) => {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO comments (UserID, Content, PostID) 
                         VALUES (?, ?, ?)`;

            // newComment phải là một mảng chứa đúng thứ tự giá trị
            db.query(sql, [
                userId,
                content,
                postID
            ], (err, result) => {
                if (err) return reject(err);

                resolve(true);
            });
        });
    },

    // Xóa 1 comment chính
    deleteMainComment: async (userId, commentID) => {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM comments WHERE ID = ? AND UserID = ?`;

            db.query(sql, [commentID, userId], (err, result) => {
                if (err) return reject(err);

                resolve(true);
            });
        });
    },

    // Xóa 1 comment chính bởi admin
    deleteMainCommentByAdmin: async (commentID) => {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM comments WHERE ID = ?`;

            db.query(sql, [commentID], (err, result) => {
                if (err) return reject(err);

                resolve(true);
            });
        });
    },

    // Xóa 1 comment phụ
    deleteReply: async (userId, replyID) => {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM replies WHERE ID = ? AND UserID = ?`;

            db.query(sql, [replyID, userId], (err, result) => {
                if (err) return reject(err);

                resolve(true);
            });
        });
    },

    // Xóa 1 comment phụ bởi admin
    deleteReplyByAdmin: async (replyID) => {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM replies WHERE ID = ?`;

            db.query(sql, [replyID], (err, result) => {
                if (err) return reject(err);

                resolve(true);
            });
        });
    },

    // Cập nhật 1 comment chính
    putMainComment: async (userId, commentID, content) => {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE comments SET Content = ? WHERE ID = ? AND UserID = ?`;

            db.query(sql, [content, commentID, userId], (err, result) => {
                if (err) return reject(err);

                resolve(true);
            });
        });
    },

    // Cập nhật 1 comment phụ
    putReply: async (userId, replyID, content) => {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE replies SET Content = ? WHERE ID = ? AND UserID = ?`;

            db.query(sql, [content, replyID, userId], (err, result) => {
                if (err) return reject(err);

                resolve(true);
            });
        });
    },

    // Thêm mới 1 comment phụ
    addReply: async (userId, content, commentID) => {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO replies (UserID, Content, CommentID) 
                         VALUES (?, ?, ?)`;

            db.query(sql, [
                userId,
                content,
                commentID
            ], (err, result) => {
                if (err) return reject(err);

                resolve(true);
            });
        });
    }
};


module.exports = commentModel;