const db = require('../config/dbConfig');

const likeModel = {
    handleLike: async function(postID, userID) {
        const like = new Promise((resolve, reject) => {
            db.query('SELECT * FROM likes WHERE PostID = ? AND UserID = ? ', [postID, userID], (error, result) => {
                if (error) {
                    reject(error);
                }
                resolve(result);
            });
        });

        // Nếu đã like rồi thì bỏ like
        const likeResult = await like;
        if (likeResult.length > 0) {
            return new Promise((resolve, reject) => {
                db.query('DELETE FROM likes WHERE PostID = ? AND UserID = ?', [postID, userID], (error, result) => {
                    if (error) {
                        reject(error);
                    }
                    resolve("unlike");
                });
            });
        }else{
            return new Promise((resolve, reject) => {
                db.query('INSERT INTO likes (PostID, UserID) VALUES (?, ?)', [postID, userID], (error, result) => {
                    if (error) {
                        reject(error);
                    }
                    resolve("like");
                });
            });
        }
    },

    // Kiểm tra xem người dùng đã like bài viết chưa
    checkLike: async function(postID, userID) {
        return new Promise((resolve, reject) => {
            db.query('SELECT * FROM likes WHERE PostID = ? AND UserID = ?', [postID, userID], (error, result) => {
                if (error) {
                    reject(error);
                }
                
                if (result.length > 0) {
                    resolve(true);
                } else {
                    resolve(false);
                }
            });
        });
    }
}

module.exports = likeModel;