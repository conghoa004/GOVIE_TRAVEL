const db = require("../config/dbConfig");

const postModel = {
  //Lấy tất cả bài viết hiển thị bên trang home
  getAllPosts: async () => {
    try {
      // 1️⃣ Lấy danh mục có bài viết
      const categories = await new Promise((resolve, reject) => {
        db.query(
          `SELECT ca.ID, ca.CategoryName
          FROM categories AS ca 
          JOIN posts AS p ON ca.ID = p.CategoryID 
          GROUP BY ca.ID, ca.CategoryName
          ORDER BY MAX(ca.CreatedAt) DESC;
          `,
          [],
          (err, result) => {
            if (err) return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
            resolve(result);
          }
        );
      });

      // 2️⃣ Dùng `Promise.all()` để lấy bài viết của từng danh mục song song
      const categoriesWithPosts = await Promise.all(
        categories.map(async (category) => {
          const posts = await new Promise((resolve, reject) => {
            db.query(
              `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                                p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                                p.Views, p.Status, p.Location
                         FROM posts AS p 
                         WHERE p.CategoryID = ? AND p.Status = 'public'
                         ORDER BY p.CreateAt DESC
                         LIMIT 3;`, // Giới hạn 4 bài viết cho mỗi danh mục
              [category.ID],
              (err, result) => {
                if (err) return reject(err);
                resolve(result);
              }
            );
          });

          return { ...category, posts }; // Trả về object mới gồm category + posts
        })
      );

      return categoriesWithPosts;
    } catch (err) {
      console.error("Lỗi:", err);
      return [];
    }
  },

  //Lấy tất cả bài viết dành cho admin
  getPostsForAdmin: async () => {
    try {
      // 1️⃣ Lấy danh mục có bài viết
      const categories = await new Promise((resolve, reject) => {
        db.query(
          `SELECT ca.ID, ca.CategoryName 
                 FROM categories AS ca 
                 JOIN posts AS p ON ca.ID = p.CategoryID 
                 GROUP BY ca.ID, ca.CategoryName, ca.CreatedAt
                 ORDER BY ca.CreatedAt DESC;`,
          [],
          (err, result) => {
            if (err) return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
            resolve(result);
          }
        );
      });

      // 2️⃣ Dùng `Promise.all()` để lấy bài viết của từng danh mục song song
      const categoriesWithPosts = await Promise.all(
        categories.map(async (category) => {
          const posts = await new Promise((resolve, reject) => {
            db.query(
              `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                                p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                                p.Views, p.Status, p.Location
                         FROM posts AS p 
                         WHERE p.CategoryID = ?
                         ORDER BY p.CreateAt DESC
                         LIMIT 3;`, // Giới hạn 3 bài viết cho mỗi danh mục
              [category.ID],
              (err, result) => {
                if (err) return reject(err);
                resolve(result);
              }
            );
          });

          return { ...category, posts }; // Trả về object mới gồm category + posts
        })
      );

      return categoriesWithPosts;
    } catch (err) {
      console.error("Lỗi:", err);
      return [];
    }
  },

  // Lấy tất cả bài viết để nạp vào gemini
  getAllPostsForGemini: () => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 WHERE p.Status = 'public'`,
        [],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Lấy 1 bài viết theo slug
  getAnyPost: (slug) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName, u.FullName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 JOIN users AS u ON p.UserID = u.ID
                 WHERE p.ID = ? AND p.Status = 'public'`,
        [slug],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result[0]);
        }
      );
    });
  },

  // Lấy 1 bài viết theo slug cho Admin (có thể xem cả private)
  getAnyPostForAdmin: (slug) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName, u.FullName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 JOIN users AS u ON p.UserID = u.ID
                 WHERE p.ID = ?`,
        [slug],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result[0]);
        }
      );
    });
  },

  // Lấy bài viết liên quan cho người dùng
  getRelatedPost: (id, categoryID) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 WHERE p.ID != ? AND p.CategoryID = ? AND p.Status = 'public'
                 ORDER BY RAND()
                 LIMIT 6`,
        [id, categoryID],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Lấy bài viết liên quan cho Admin (có thể xem cả private)
  getRelatedPostForAdmin: (id, categoryID) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 WHERE p.ID != ? AND p.CategoryID = ?
                 ORDER BY RAND()
                 LIMIT 6`,
        [id, categoryID],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Cập nhật view cho bài viết
  updateView: (id) => {
    return new Promise((resolve, reject) => {
      db.query(
        `UPDATE posts SET Views = Views + 1 WHERE ID = ?; INSERT INTO views (PostID) VALUES (?)`,
        [id, id],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(true);
        }
      );
    });
  },

  // Lấy bài viết nổi bật cho người dùng (Slider)
  getHotPost: () => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 WHERE p.Highlighted = 1 AND p.Status = 'public'
                 ORDER BY p.CreateAt DESC`,
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Lấy bài viết nổi bật dành cho Admin (Slider)
  getHotPostForAdmin: () => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 WHERE p.Highlighted = 1
                 ORDER BY p.CreateAt DESC`,
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Tìm kiếm bài viết cho người dùng
  searchPost: (keyword, province) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 WHERE p.Title LIKE ? AND p.Status = 'public' AND p.Location LIKE ?
                 ORDER BY p.CreateAt DESC`,
        [`%${keyword}%`, `%${province}%`],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Tìm kiếm bài viết cho Admin
  searchPostForAdmin: (keyword, province) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 WHERE p.Title LIKE ? AND p.Location LIKE ?
                 ORDER BY p.CreateAt DESC`,
        [`%${keyword}%`, `%${province}%`],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Lấy tất cả bài viết đã lưu cho người dùng
  getSavedPosts: (userId) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 JOIN bookmarks AS b ON p.ID = b.PostID
                 WHERE b.UserID = ? AND p.Status = 'public'
                 ORDER BY p.CreateAt DESC`,
        [userId],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Lấy tất cả bài viết đã lưu cho Admin
  getSavedPostsForAdmin: (userId) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 JOIN bookmarks AS b ON p.ID = b.PostID
                 WHERE b.UserID = ?
                 ORDER BY p.CreateAt DESC`,
        [userId],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Lấy tất cả bài viết đã like cho người dùng
  getLikedPosts: (userId) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 JOIN likes AS l ON p.ID = l.PostID
                 WHERE l.UserID = ? AND p.Status = 'public'
                 ORDER BY p.CreateAt DESC`,
        [userId],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },

  // Lấy tất cả bài viết đã like cho Admin
  getLikedPostsForAdmin: (userId) => {
    return new Promise((resolve, reject) => {
      db.query(
        `SELECT p.ID, p.Title, p.Description, p.CategoryID, p.Thumbnail, 
                        p.Content, p.CreateAt, p.UpdateAt, p.UserID, p.Likes, 
                        p.Views, p.Status, p.Location, ca.CategoryName
                 FROM posts AS p 
                 JOIN categories AS ca ON p.CategoryID = ca.ID
                 JOIN likes AS l ON p.ID = l.PostID
                 WHERE l.UserID = ?
                 ORDER BY p.CreateAt DESC`,
        [userId],
        (err, result) => {
          if (err) {
            return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
          }
          resolve(result);
        }
      );
    });
  },
};

module.exports = postModel;
