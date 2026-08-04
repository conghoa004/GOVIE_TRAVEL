// Thêm CSDL
const db = require('../config/dbConfig');

const homeModel = {
    // Lấy năm đăng bài viết
    getYear: async () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT DISTINCT YEAR(CreateAt) AS year FROM posts ORDER BY year DESC", [], (err, result) => {
                if (err) {
                    console.error("Lỗi getYear:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            })
        })
    },

    // Tính tống bài viết theo năm và tháng
    getTotalPosts: async (month, year) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT COUNT(*) AS total FROM posts WHERE MONTH(CreateAt) = ? AND YEAR(CreateAt) = ? AND Status = 'public'", [month, year], (err, result) => {
                if (err) {
                    console.error("Lỗi getTotalPosts:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result[0]);
            })
        })
    },

    // Tổng lượt xem bài viết theo tháng, năm người dùng chọn
    getTotalViews: async (month, year) => {
        return new Promise((resolve, reject) => {
            db.query(`SELECT COUNT(*) AS total FROM views AS v JOIN posts AS p ON v.PostID = p.ID 
                WHERE MONTH(v.CreateAt) = ? AND YEAR(v.CreateAt) = ? AND p.Status = 'public'`, [month, year], (err, result) => {
                if (err) {
                    console.error("Lỗi getTotalViews:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result[0]);
            })
        })
    },

    // Tổng lượt like bài viết theo tháng, năm người dùng chọn
    getTotalLikes: async (month, year) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT COUNT(*) AS total FROM likes AS l JOIN posts AS p ON l.PostID = p.ID WHERE MONTH(l.CreateAt) = ? AND YEAR(l.CreateAt) = ? AND p.Status = 'public'", [month, year], (err, result) => {
                if (err) {
                    console.error("Lỗi getTotalLikes:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result[0]);
            })
        })
    },

    // Tổng người dùng truy cập bài viết theo tháng, năm người dùng chọn
    getTotalUsers: async (month, year) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT COUNT(*) AS total FROM users WHERE MONTH(CreatedAt) = ? AND YEAR(CreatedAt) = ?", [month, year], (err, result) => {
                if (err) {
                    console.error("Lỗi getTotalUsers:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result[0]);
            })
        })
    },

    // Lấy 5 bài viết có lượt view cao nhất
    getHotPost: async (month, year) => {
        return new Promise((resolve, reject) => {
            db.query(`SELECT p.Title, COUNT(v.ID) AS Views FROM posts AS p JOIN views AS v ON p.ID = v.PostID 
                WHERE MONTH(v.CreateAt) = ? AND YEAR(v.CreateAt) = ?  
                AND p.Status = 'public'
                GROUP BY p.ID, p.Title 
                ORDER BY Views DESC LIMIT 5`, [month, year], (err, result) => {
                if (err) {
                    console.error("Lỗi getHotPost:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            })
        })
    },

    // Lấy 5 người dùng tương tác bài viết theo tháng, năm người dùng chọn
    getTopUsers: async (month, year) => {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT 
                    u.ID,
                    u.FullName,
                    COUNT(DISTINCT l.PostID) AS TotalLikes,
                    COUNT(DISTINCT c.ID) AS TotalComments,
                    COUNT(DISTINCT r.ID) AS TotalReplies,
                    (COUNT(DISTINCT l.PostID) + COUNT(DISTINCT c.ID) + COUNT(DISTINCT r.ID)) AS TotalInteractions
                FROM 
                    users u
                LEFT JOIN 
                    likes l ON u.ID = l.UserID AND MONTH(l.CreateAt) = ? AND YEAR(l.CreateAt) = ?
                LEFT JOIN 
                    comments c ON u.ID = c.UserID AND MONTH(c.CreateAt) = ? AND YEAR(c.CreateAt) = ?
                LEFT JOIN 
                    replies r ON u.ID = r.UserID AND MONTH(r.CreatedAt) = ? AND YEAR(r.CreatedAt) = ?
                WHERE 
                    u.Role = 'user'
                    AND u.Status = 'active'
                GROUP BY 
                    u.ID, u.FullName
                HAVING 
                    TotalInteractions > 0
                ORDER BY 
                    TotalInteractions DESC
            `;
            db.query(query, [month, year, month, year, month, year], (err, result) => {
                if (err) {
                    console.error("Lỗi getTopUsers:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            });
        });
    },

    // Đếm số bài viết của danh mục theo tháng, năm người dùng chọn
    getTotalPostOfCategory: async (month, year) => {
        return new Promise((resolve, reject) => {
            db.query(`SELECT c.ID AS CategoryID, c.CategoryName, COUNT(*) AS total FROM posts AS p
                    JOIN categories AS c ON p.CategoryID = c.ID
                    JOIN views AS v ON p.ID = v.PostID
                    WHERE MONTH(v.CreateAt) = ? AND YEAR(v.CreateAt) = ? AND p.Status = 'public' GROUP BY c.ID, c.CategoryName`, [month, year], (err, result) => {
                if (err) {
                    console.error("Lỗi getTotalPostOfCategory:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            })
        })
    },

    // Thống kê lượt truy cập theo tháng
    getStatistics: async (month, year) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT CONCAT('Day ', Days) AS Days, Years, Counts, Days AS Day FROM visits WHERE Months = ? AND Years = ? ORDER BY Day", [month, year], (err, result) => {
                if (err) {
                    console.error("Lỗi getStatistics:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            })
        })
    },

    // Lấy 5 địa điểm du lịch xem nhiều nhất
    getTopLocations: async (month, year) => {
        return new Promise((resolve, reject) => {
            db.query(`
                SELECT p.Location, COUNT(v.ID) AS TotalViews 
                FROM posts AS p 
                JOIN views AS v ON p.ID = v.PostID 
                WHERE MONTH(v.CreateAt) = ? AND YEAR(v.CreateAt) = ? AND p.Status = 'public' AND p.Location IS NOT NULL AND p.Location != ''
                GROUP BY p.Location 
                ORDER BY TotalViews DESC LIMIT 5
            `, [month, year], (err, result) => {
                if (err) {
                    console.error("Lỗi getTopLocations:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            });
        });
    },

    // Lấy 5 bài viết được lưu (bookmark) nhiều nhất
    getTopBookmarks: async () => {
        return new Promise((resolve, reject) => {
            db.query(`
                SELECT p.ID, p.Title, COUNT(b.UserID) AS TotalBookmarks 
                FROM posts AS p 
                JOIN bookmarks AS b ON p.ID = b.PostID 
                WHERE p.Status = 'public'
                GROUP BY p.ID, p.Title 
                ORDER BY TotalBookmarks DESC LIMIT 5
            `, [], (err, result) => {
                if (err) {
                    console.error("Lỗi getTopBookmarks:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            });
        });
    },

    // Lấy 5 nhật ký hoạt động mới nhất
    getRecentActivities: async () => {
        return new Promise((resolve, reject) => {
            db.query(`
                SELECT h.ID, h.ActionType, h.Entity, h.Description, h.CreatedAt, u.FullName AS AdminName
                FROM historys h
                LEFT JOIN users u ON h.UserID = u.ID
                ORDER BY h.CreatedAt DESC LIMIT 5
            `, [], (err, result) => {
                if (err) {
                    console.error("Lỗi getRecentActivities:", err);
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            });
        });
    },
}

module.exports = homeModel

