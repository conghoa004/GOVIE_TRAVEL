const db = require("../config/dbConfig");

const geminiModel = {
    // Lấy tất cả thông tin user
    getAllUser: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM users", (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    },

    // Lấy tất cả danh mục
    getAllCategory: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM categories", (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    },

    // Lấy tất cả bài viết
    getAllPosts: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM posts", (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    },

    // Lấy tất cả comment
    getAllComments: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM comments", (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    },

    // Lấy tất cả reply
    getAllReplies: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM replies", (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    },

    // Lấy tất cả history truy cập
    getAllHistory: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM historys", (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    },

    // Lấy tất cả lượt truy cập trang web
    getAllVisited: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM visits", (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    },

    // Lây tất cả lượt thích
    getAllLikes: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM likes", (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    },

    // Lấy tất cả lượt lưu bài viết
    getAllSaved: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM bookmarks", (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(result);
                }
            });
        });
    },
};

module.exports = geminiModel