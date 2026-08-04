const db = require('../config/dbConfig');

const bookmarkModel = {
    checkBookmark: async (userId, postID) => {
        return new Promise((resolve, reject) => {
            db.query(`SELECT * FROM bookmarks WHERE UserID = ? AND PostID = ?`, [userId, postID], (error, result) => {
                if (error) {
                    reject({ result: "errDB" });
                } else {
                    if (result.length > 0) {
                        resolve(true);
                    } else {
                        resolve(false);
                    }
                }
            });
        });
    },

    addBookmark: async (userId, postId) => {
        // Kiểm tra xem bài viết đã được lưu chưa
        const isBookmarked = await bookmarkModel.checkBookmark(userId, postId);

        // Nếu đã lưu thì xóa bookmark
        if (isBookmarked) {
            return new Promise((resolve, reject) => {
                db.query(`DELETE FROM bookmarks WHERE UserID = ? AND PostID = ?`, [userId, postId], (error, result) => {
                    if (error) {
                        reject({ result: "errDB" });
                    } else {
                        resolve('unbookmark');
                    }
                });
            });
        }else{
            // Nếu chưa lưu thì thêm bookmark
            return new Promise((resolve, reject) => {
                db.query(`INSERT INTO bookmarks (UserID, PostID) VALUES (?, ?)`, [userId, postId], (error, result) => {
                    if (error) {
                        reject({ result: "errDB" });
                    } else {
                        resolve('bookmark');
                    }
                });
            });
        }
    },
}

module.exports = bookmarkModel;