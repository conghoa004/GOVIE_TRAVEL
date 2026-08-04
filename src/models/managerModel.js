const db = require("../config/dbConfig");
require("dotenv").config();

// ======QUẢN LÝ NGƯỜI DÙNG======
// Hàm xử lý
const managerModel = {
    // Lấy 100 user đầu tiên trong DB
    getUser: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT ID, FullName, Email, Role, Status, CreatedAt, UpdateAt, Avatar FROM `users` ORDER BY UpdateAt DESC LIMIT 100", [], (err, result) => {
                if (err) {
                    return reject({ result: "errGetData", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            })
        })
    },

    // Kiểm tra người dùng đó có phỉa Admin (Root) không
    isUserRoot: (userID) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT Email FROM `users` WHERE ID = ?", [userID], (err, result) => {
                if (err) {
                    return reject({ result: "errGetData", message: "Lỗi truy vấn dữ liệu" });
                }

                if (result[0].Email == process.env.ACCOUNT_ROOT) {
                    return reject({ result: "errRoot", message: "Lỗi xóa tài khoản" });
                }

                return resolve(true);
            })
        })
    },

    // Xóa 1 User theo ID
    delUser: (userID) => {
        return new Promise((resolve, reject) => {
            db.query("DELETE FROM `users` WHERE ID = ?", [userID], (err, result) => {
                if (err) {
                    return reject({ result: "errDel", message: "Lỗi xóa dữ liệu" });
                }

                return resolve(true);
            })
        })
    },

    // Lấy thông tin 1 User bất kì
    getAnyUser: (userID) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT ID, FullName, Email, Role, Status, Avatar FROM `users` WHERE ID = ?", [userID], (err, result) => {
                if (err) {
                    return reject({ result: "errGetData", message: "Lỗi truy vấn dữ liệu" });
                }

                return resolve(result[0]);
            })
        })
    },

    // Kiểm tra email có tồn tại không và nó được phép trùng với email hiện tại
    checkMail: (email) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT `ID`, `Email` FROM `users` WHERE Email = ?", [email], (err, result) => {
                if (err) {
                    return reject({ "result": "errData", message: "Lỗi truy vẫn dữ liệu: " + err });
                }

                return resolve(result);
            })
        })
    },

    // Chỉnh sửa người dùng
    editUser: (fullname, email, role, status, id) => {
        return new Promise((resolve, reject) => {
            db.query("UPDATE `users` SET `FullName` = ?,`Email`= ?,`Role`= ?,`Status`= ? WHERE ID = ?", [fullname, email, role, status, id], (err, result) => {
                if (err) {
                    return reject({ result: "errGetData", message: "Lỗi truy vấn dữ liệu" });
                }

                return resolve(true);
            })
        })
    },

    // Thêm người dùng
    addUser: (fullname, email, password) => {
        return new Promise((resolve, reject) => {
            db.query("INSERT INTO `users`(`FullName`, `Email`, `PasswordHash`, `Role`) VALUES (?, ?, ?, ?)",
                [fullname, email, password, "admin"], (err, result) => {
                    if (err) {
                        return reject({ result: "errAddData", message: "Lỗi truy vấn dữ liệu" });
                    }

                    return resolve(true);
                })
        })
    },

    // Tìm kiếm người dùng
    searchUser: (key, role) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT ID, FullName, Email, Avatar, Role, Status, CreatedAt, UpdateAt FROM `users` WHERE (FullName LIKE ? OR Email LIKE ?) AND Role LIKE ? ORDER BY UpdateAt DESC LIMIT 100",
                [`%${key}%`, `%${key}%`, `%${role}%`], (err, result) => {
                    if (err) {
                        return reject({ result: "errGetData", message: "Lỗi truy vấn dữ liệu" });
                    }

                    return resolve(result);
                })
        })
    },

    // =========QUẢN LÝ DANH MỤC===========
    // Lấy 100 danh mục đầu tiên
    getCategory: () => {
        return new Promise((resolve, reject) => {
            db.query("SELECT `ID`, `CategoryName`, `Description`, `CategoryImage`, `CreatedAt`, `UpdatedAt` FROM `categories` ORDER BY CreatedAt DESC LIMIT 100", [], (err, result) => {
                if (err) {
                    return reject({ result: "errGetData", message: "Lỗi truy vấn dữ liệu" });
                }

                return resolve(result);
            })
        })
    },

    // Thêm danh mục
    addCategory: (categoryName, description, image) => {
        return new Promise((resolve, reject) => {
            db.query("INSERT INTO `categories`(`CategoryName`, `Description`, `CategoryImage`) VALUES (?, ?, ?)",
                [categoryName, description, image], (err, result) => {
                    if (err) {
                        return reject({ result: "errAddData", message: "Lỗi truy vấn dữ liệu" });
                    }

                    return resolve(true);
                })
        })
    },

    // Xóa thông tin 1 danh mục
    delCategory: (categoryID) => {
        return new Promise((resolve, reject) => {
            db.query("DELETE FROM `categories` WHERE ID = ?", [categoryID], (err, result) => {
                if (err) {
                    return reject({ result: "errDel", message: "Lỗi xóa dữ liệu" });
                }

                return resolve(true);
            })
        })
    },

    // Lấy thông tin 1 danh mục bất kì
    getAnyCategory: (id) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT `ID`, `CategoryName`, `Description`, `CategoryImage` FROM `categories`  WHERE ID = ?", [id], (err, result) => {
                if (err || result.length == 0) {
                    return reject({ result: "errDel", message: "Lỗi xóa dữ liệu" });
                }

                return resolve(result[0]);
            })
        })
    },

    // Chỉnh sửa danh mục
    editCategory: (categoryName, description, image, id) => {
        if (image) {
            return new Promise((resolve, reject) => {
                db.query("UPDATE `categories` SET `CategoryName`= ?,`Description`= ?,`CategoryImage`= ? WHERE ID = ?",
                    [categoryName, description, image, id], (err, result) => {
                        if (err) {
                            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                        }

                        return resolve(true);
                    })
            })
        } else {
            return new Promise((resolve, reject) => {
                db.query("UPDATE `categories` SET `CategoryName`= ?,`Description`= ? WHERE ID = ?",
                    [categoryName, description, id], (err, result) => {
                        if (err) {
                            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                        }

                        return resolve(true);
                    })
            })
        }
    },

    // Tìm kiếm danh mục
    searchCategory: (key) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT `ID`, `CategoryName`, `Description`, `CategoryImage`, `CreatedAt`, `UpdatedAt` FROM `categories` WHERE CategoryName LIKE ?  ORDER BY UpdatedAt DESC LIMIT 100", [`%${key}%`], (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }

                return resolve(result);
            })
        })
    },

    // ====QUẢN LÝ BÀI VIẾT=====
    // Lấy 100 bài viết đầu tiên
    getPosts: () => {
        return new Promise((resolve, reject) => {
            db.query(
                `SELECT 
                    p.ID, 
                    p.Title, 
                    p.Description, 
                    p.CategoryID, 
                    p.Thumbnail, 
                    p.Content, 
                    p.CreateAt, 
                    p.UpdateAt, 
                    u.FullName,  -- Lấy tên người viết bài
                    p.Likes, 
                    p.Views, 
                    p.Status, 
                    p.Location,
                    cat.CategoryName,  -- Lấy tên danh mục
                    p.Highlighted,

                    -- Tính tổng số bình luận và trả lời
                    (COUNT(DISTINCT c.ID) + COUNT(DISTINCT r.ID)) AS TotalComments 

                    FROM posts AS p
                    JOIN users AS u ON p.UserID = u.ID  -- Kết nối bảng users để lấy FullName
                    JOIN categories AS cat ON p.CategoryID = cat.ID  -- Kết nối bảng categories để lấy CategoryName
                    LEFT JOIN comments AS c ON p.ID = c.PostID  -- Kết nối bảng comments
                    LEFT JOIN replies AS r ON c.ID = r.CommentID  -- Kết nối bảng replies

                    GROUP BY p.ID
                    ORDER BY p.CreateAt DESC
                    LIMIT 100;
                    `,
                [],
                (err, result) => {
                    if (err) {
                        return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                    }

                    return resolve(result);
                }
            );
        })
    },

    // Lấy thông tin 1 bài viết bất kì
    getAnyInfoPost: (id) => {
        return new Promise((resolve, reject) => {
            db.query(
                `SELECT 
                    p.ID, 
                    p.Title, 
                    p.Description, 
                    p.CategoryID, 
                    p.Thumbnail, 
                    p.Content, 
                    p.CreateAt, 
                    p.UpdateAt, 
                    u.FullName,  -- Lấy tên người viết bài
                    p.Likes, 
                    p.Views, 
                    p.Status, 
                    p.Location,
                    cat.CategoryName,  -- Lấy tên danh mục
                    p.Highlighted,

                    -- Tính tổng số bình luận và trả lời
                    (COUNT(DISTINCT c.ID) + COUNT(DISTINCT r.ID)) AS TotalComments 

                    FROM posts AS p
                    JOIN users AS u ON p.UserID = u.ID  -- Kết nối bảng users để lấy FullName
                    JOIN categories AS cat ON p.CategoryID = cat.ID  -- Kết nối bảng categories để lấy CategoryName
                    LEFT JOIN comments AS c ON p.ID = c.PostID  -- Kết nối bảng comments
                    LEFT JOIN replies AS r ON c.ID = r.CommentID  -- Kết nối bảng replies

                    WHERE p.ID = ?

                    GROUP BY p.ID
                    ORDER BY p.CreateAt DESC
                    LIMIT 100;
                    `,
                [id],
                (err, result) => {
                    if (err) {
                        return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                    }

                    return resolve(result[0]);
                }
            );
        })
    },

    // Thêm bài viết mới vào DB
    addPosts: (title, description, category, thumbnail, content, author, status, location) => {
        return new Promise((resolve, reject) => {
            db.query("INSERT INTO `posts`(`Title`, `Description`, `CategoryID`, `Thumbnail`, `Content`, `UserID`, `Status`, `Location`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [title, description, category, thumbnail, content, author, status, location], (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }

                return resolve(true);
            })
        })
    },

    // Xóa bài viết
    delPosts: (id) => {
        return new Promise((resolve, reject) => {
            db.query("DELETE FROM `posts` WHERE ID = ?", [id], (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }

                return resolve(true);
            })
        })
    },

    // Lấy thông tin 1 bài viết bất kì
    getAnyPost: (id) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT * FROM `posts` WHERE ID = ?", [id], (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }

                return resolve(result[0]);
            })
        })
    },

    // Xử lý cập nhật bài viết
    editPost: (title, description, category, thumbnail, content, status, location, postId) => {
        return new Promise((resolve, reject) => {
            // Nếu không có thumbnail mới, chỉ cập nhật các trường khác
            if (thumbnail == null) {
                db.query(
                    "UPDATE `posts` SET `Title` = ?, `Description` = ?, `CategoryID` = ?, `Content` = ?, `Status` = ?, `Location` = ? WHERE `ID` = ?",
                    [title, description, category, content, status, location, postId],
                    (err, result) => {
                        if (err) {
                            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                        }
                        return resolve(true);
                    }
                );
            } else {
                // Nếu có thumbnail mới, cập nhật cả thumbnail
                db.query(
                    "UPDATE `posts` SET `Title` = ?, `Description` = ?, `CategoryID` = ?, `Thumbnail` = ?, `Content` = ?, `Status` = ?, `Location` = ? WHERE `ID` = ?",
                    [title, description, category, thumbnail, content, status, location, postId],
                    (err, result) => {
                        if (err) {
                            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                        }
                        return resolve(true);
                    }
                );
            }
        });
    },

    // Hàm tìm kiếm bài viết
    searchPost: (key, status, categoryName) => {
        return new Promise((resolve, reject) => {
            db.query(
                `SELECT 
                    p.ID, 
                    p.Title, 
                    p.Description, 
                    p.CategoryID, 
                    p.Thumbnail, 
                    p.Content, 
                    p.CreateAt, 
                    p.UpdateAt, 
                    u.FullName,  -- Lấy tên người viết bài
                    p.Likes, 
                    p.Views, 
                    p.Status, 
                    p.Location,
                    cat.CategoryName,  -- Lấy tên danh mục
                    p.Highlighted,

                    -- Tính tổng số bình luận và trả lời
                    (COUNT(DISTINCT c.ID) + COUNT(DISTINCT r.ID)) AS TotalComments 

                    FROM posts AS p
                    JOIN users AS u ON p.UserID = u.ID  -- Kết nối bảng users để lấy FullName
                    JOIN categories AS cat ON p.CategoryID = cat.ID  -- Kết nối bảng categories để lấy CategoryName
                    LEFT JOIN comments AS c ON p.ID = c.PostID  -- Kết nối bảng comments
                    LEFT JOIN replies AS r ON c.ID = r.CommentID  -- Kết nối bảng replies

                    WHERE p.Title LIKE ? AND p.Status LIKE ? AND cat.categoryName LIKE ?

                    GROUP BY p.ID
                    ORDER BY p.UpdateAt DESC
                    LIMIT 100;
                    `,
                [`%${key}%`, `%${status}%`, `%${categoryName}%`],
                (err, result) => {
                    if (err) {
                        return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                    }

                    return resolve(result);
                }
            );
        })
    },

    // Lấy bài viết nổi bật
    getHotPost: (key, status) => {
        return new Promise((resolve, reject) => {
            db.query(
                `SELECT 
                    p.ID, 
                    p.Title, 
                    p.Description, 
                    p.CategoryID, 
                    p.Thumbnail, 
                    p.Content, 
                    p.CreateAt, 
                    p.UpdateAt, 
                    u.FullName,  -- Lấy tên người viết bài
                    p.Likes, 
                    p.Views, 
                    p.Status, 
                    p.Location,
                    cat.CategoryName,  -- Lấy tên danh mục
                    p.Highlighted,

                    -- Tính tổng số bình luận và trả lời
                    (COUNT(DISTINCT c.ID) + COUNT(DISTINCT r.ID)) AS TotalComments 

                    FROM posts AS p
                    JOIN users AS u ON p.UserID = u.ID  -- Kết nối bảng users để lấy FullName
                    JOIN categories AS cat ON p.CategoryID = cat.ID  -- Kết nối bảng categories để lấy CategoryName
                    LEFT JOIN comments AS c ON p.ID = c.PostID  -- Kết nối bảng comments
                    LEFT JOIN replies AS r ON c.ID = r.CommentID  -- Kết nối bảng replies

                    WHERE p.Title LIKE ? AND p.Status LIKE ? AND p.Highlighted = 1

                    GROUP BY p.ID
                    ORDER BY p.UpdateAt DESC
                    LIMIT 100;
                    `,
                [`%${key}%`, `%${status}%`],
                (err, result) => {
                    if (err) {
                        return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                    }

                    return resolve(result);
                }
            );
        })
    },

    // Cập nhật bài viết nổi bật
    updateHotPost: (id) => {
        return new Promise((resolve, reject) => {
            db.query(
                "UPDATE `posts` SET `Highlighted` = CASE WHEN `Highlighted` = 0 OR `Highlighted` IS NULL THEN 1 ELSE 0 END WHERE `ID` = ?",
                [id],
                (err, result) => {
                    if (err) {
                        return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                    }
                    return resolve(true);
                }
            );
        });
    },

    // XỬ LÝ LỊCH SỬ TRUY CẬP
    // Lấy 100 bài viết đầu tiên
    getHistory: () => {
        return new Promise((resolve, reject) => {
            db.query(
                `SELECT h.ID, u.FullName, h.UserID, h.ActionType, h.Entity, h.Description, h.CreatedAt 
                 FROM historys AS h 
                 JOIN users AS u ON h.UserID = u.ID 
                 ORDER BY h.CreatedAt DESC 
                 LIMIT 100;`,
                (err, result) => {
                    if (err) {
                        return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                    }
                    return resolve(result);
                }
            );
        });
    },

    // Lấy tên các Adim
    getAdmins: () => {
        return new Promise((resolve, reject) => {
            db.query(`SELECT DISTINCT u.FullName, u.ID
                        FROM users AS u
                        JOIN historys AS h ON u.ID = h.UserID
                        WHERE u.Role = 'admin'`, (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(result);
            });
        });
    },

    // Xóa lịch sử
    delHistory: (id) => {
        return new Promise((resolve, reject) => {
            db.query("DELETE FROM `historys` WHERE `ID` = ?", [id], (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(true);
            });
        });
    },

    // Thêm một lịch sừ truy cập
    addHistory: (userID, ActionType, Entity, Description) => {
        return new Promise((resolve, reject) => {
            db.query("INSERT INTO `historys`(`UserID`, `ActionType`, `Entity`, `Description`) VALUES (?, ?, ?, ?)", [userID, ActionType, Entity, Description], (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(true);
            });
        });
    },

    // Tìm kiếm lịch sử truy cập
    searchHistory: (logSearchInput, actionFilter, entityFilter, adminFilter) => {
        return new Promise((resolve, reject) => {
            db.query(
                `SELECT h.ID, u.FullName, h.UserID, h.ActionType, h.Entity, h.Description, h.CreatedAt 
                 FROM historys AS h 
                 JOIN users AS u ON h.UserID = u.ID 
                 WHERE h.Description LIKE ? AND h.ActionType LIKE ? AND h.Entity LIKE ? AND u.ID LIKE ?
                 ORDER BY h.CreatedAt DESC LIMIT 100;`,
                [`%${logSearchInput}%`, `%${actionFilter}%`, `%${entityFilter}%`, `%${adminFilter}%`],
                (err, result) => {
                    if (err) {
                        return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                    }
                    return resolve(result);
                }
            );
        });
    },

    // XỬ LÝ XÓA ẢNH KHÔNG CẦN THIẾT TRONG FOLDER UPLOADS
    getAllImage: () => {
        return new Promise((resolve, reject) => {
            db.query(`SELECT Thumbnail AS Image, Content FROM posts
                    UNION
                    SELECT CategoryImage AS Image, NULL AS Content FROM categories
                    UNION
                    SELECT Avatar AS Image, NULL AS Content FROM users
                    `, (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }

                return resolve(result);
            });
        });
    },
}

module.exports = managerModel
