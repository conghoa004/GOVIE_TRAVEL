const db = require('../config/dbConfig');

const categoriesModel = {
    // Lấy tất cả bài viết của danh mục
    getAllPostOfCategory: (id) => {
        return new Promise((resolve, reject) => {
            db.query(
                `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 WHERE p.CategoryID = ? AND p.Status = 'public'`,
                [id],
                (err, result) => {
                    if (err) {
                        return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                    }
                    resolve(result);
                }
            );
        });
    },

    // Lấy tất cả bài viết nếu người dùng đó là admin
    getAllPostOfCategoryForAdmin: (id) => {
        return new Promise((resolve, reject) => {
            db.query(
                `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 WHERE p.CategoryID = ?`,
                [id],
                (err, result) => {
                    if (err) {
                        return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                    }
                    resolve(result);
                }
            );
        });
    },
}

module.exports = categoriesModel;