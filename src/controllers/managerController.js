// Import model
const managerModel = require("../models/managerModel");
const userValidate = require("../validation/userValidate");
const categoryValidate = require("../validation/categoryValidate");
const commentModel = require("../models/commentModels");
const { delSession, editSession } = require("../config/sessionConfig");
const bcrypt = require("bcrypt");
const fs = require("fs"); // Import fs
const path = require("path"); // Import path

// Hàm xử lý
const managerController = {
    // ===========QUẢN LÝ NGƯỜI DÙNG=======

    // Hiển thị trang quản lý người dùng (User)
    renderViewUser: async (req, res) => {
        try {
            // Lấy 100 user đầu tiên trong DB
            const users = await managerModel.getUser();
            res.render("admin/manager_user", { users: users });
        } catch (err) {
            console.error("Lỗi khi lấy dữ liệu người dùng:", err);

            // Kiểm tra nếu lỗi là "errGetData"
            if (err.result === "errGetData") {
                return res.render("admin/manager_user", { users: [] });
            }

            // Nếu là lỗi khác, trả về trang lỗi
            res.status(500).send("Lỗi server");
        }
    },

    // Xử lý xóa User
    delUser: async (req, res) => {
        try {
            const { userID } = req.body;

            // Kiểm tra email của người dùng
            await managerModel.isUserRoot(userID);

            // Thực hiện xóa
            await managerModel.delUser(userID);

            // Lưu lịch sử truy cập
            await managerModel.addHistory(req.session.user.ID, "delete", `Người dùng`, `Đã xóa người dùng (ID: ${userID})`);

            // Thực hiện đăng xuất người dùng ra khỏi hệ thống
            delSession(userID);

            return res.status(200).json({ result: true, message: "Xóa dữ liệu thành công!" });
        } catch (error) {
            if (error.result == "errDel") {
                return res.status(400).json({ result: "errDel", message: "Lỗi xóa dữ liệu" });
            }

            if (error.result == "errRoot") {
                return res.status(400).json({ result: "errRoot", message: "Lỗi xóa dữ liệu" });
            }

            return res.status(500).json({ result: "errSystem", message: "Lỗi hệ thống" });
        }
    },

    // Hiển thị trang chỉnh sửa User
    renderViewEditUser: async (req, res) => {
        try {
            const userID = req.query.id;

            // Lấy user theo ID
            const user = await managerModel.getAnyUser(userID);
            // console.log(user)
            res.render("admin/edit_user", { user: user });
        } catch (err) {
            console.error("Lỗi khi lấy dữ liệu người dùng:", err);

            // Kiểm tra nếu lỗi là "errGetData"
            if (err.result === "errGetData") {
                return res.render("admin/edit_user", { users: [] });
            }

            // Nếu là lỗi khác, trả về trang lỗi
            res.status(500).send("Lỗi server");
        }
    },

    // Thực hiện chỉnh sửa User
    editUser: async (req, res) => {
        try {
            const {
                email,
                fullName,
                id,
                role,
                status,
            } = req.body.data;

            // Kiểm tra email đảm bảo không bị trùng
            const checkEmail = await managerModel.checkMail(email);

            if (checkEmail.length > 0) {
                if (checkEmail[0].ID != id) {
                    return res.status(400).json({ result: "errEmail", message: "Mail không hợp lệ" });
                }
            }

            // Cập nhật dành riêng cho tài khoản ROOT
            if (email == process.env.ACCOUNT_ROOT) {
                // Cập nhật dữ liệu
                const result = await managerModel.editUser(fullName, email, "admin", "active", id);

                if (result) {
                    // Chỉnh sửa phiên người dùng
                    editSession(id, { "ID": id, "FullName": fullName, "Email": process.env.ACCOUNT_ROOT, "Role": "admin", "Status": "active", "Avatar": req.session.user.Avatar })

                    return res.status(200).json({ result: true, message: "Cập nhật thành công" });
                }
            }

            // Kiểm tra dữ liệu đầu vào
            if (!userValidate.isValidFullName(fullName) || !userValidate.isValidEmail(email) ||
                !userValidate.isRole(role) || !userValidate.isStatus(status)) {
                // Xử lý lỗi    
                return res.status(400).json({ result: "errData", message: "Lỗi dữ liệu" });
            }

            // Cập nhật dữ liệu
            const result = await managerModel.editUser(fullName, email, role, status, id);

            if (result) {
                if (status == "blocked") {
                    // Thực hiện đăng xuất người dùng ra khỏi hệ thống
                    delSession(id);
                }

                if (status == "active") {
                    // Chỉnh sửa phiên người dùng
                    editSession(id, { "ID": id, "FullName": fullName, "Email": email, "Role": role, "Status": status, "Avatar": req.session.user.Avatar })
                }

                // Lưu lịch sử truy cập
                await managerModel.addHistory(req.session.user.ID, "edit", `Người dùng`, `Đã cập nhật thông tin người dùng (ID: ${id})`);

                return res.status(200).json({ result: true, message: "Cập nhật thành công" });
            }
        } catch (err) {
            console.error("Lỗi khi lấy dữ liệu người dùng:", err);

            return res.status(500).json({ result: "errSystem", message: "Lỗi hệ thống" });
        }
    },

    // Hiển thị trang thêm tài khoản
    renderViewAddUser: (req, res) => {
        res.render("admin/add_user");
    },

    // Thêm người dùng mới
    addUser: async (req, res) => {
        try {
            // Lấy thông tin người dùng
            const { fullName, email, password } = req.body.data;

            // Kiêm rtra dữ liệu
            if (!userValidate.isValidFullName(fullName) || !userValidate.isValidEmail(email) || !userValidate.isValidPassword(password)) {
                return res.status(400).json({ result: "errData", message: "Dữ liệu không hợp lệ" });
            }

            // Kiểm tra email có trùng không
            const isEmail = await managerModel.checkMail(email);

            if (isEmail.length > 0) {
                return res.status(400).json({ result: "errEmail", message: "Email không hợp lệ" });
            }

            // Mã hóa password
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);

            // Thực hiện thêm user
            const result = await managerModel.addUser(fullName, email, hashedPassword);

            if (result) {
                // Lưu lịch sử truy cập
                await managerModel.addHistory(req.session.user.ID, "add", "Người dùng", `Đã thêm người dùng mới: "${fullName}"`);

                // Trả về thành công
                return res.status(200).json({ result: true, message: "Thêm thành công" });
            }

        } catch (error) {
            if (error.result == "errAddData") {
                return res.status(400).json(error.result);
            }

            return res.status(500).json({ result: "errSys", message: "Lỗi hệ thống" });
        }
    },

    // Tìm kiếm người dùng
    searchUser: async (req, res) => {
        try {
            const { key, role } = req.body;

            if (role != "" && role != "admin" && role != "user") {
                return res.status(400).json({ result: "errData", message: "Lỗi dữ liệu" });
            }

            console.log(role)

            const users = await managerModel.searchUser(key, role);

            res.status(200).json({ result: users, message: "Thành công" });
        } catch (error) {
            if (error.result == "errGetData") {
                return res.status(400).json(error.result);
            }

            return res.status(500).json({ result: "errSys", message: "Lỗi hệ thống" });
        }
    },

    // ===========QUẢN LÝ DANH MỤC=======

    // Hiển thị trang quản lý danh mục
    renderViewCategory: async (req, res) => {
        try {
            // Lấy 100 danh mục đầu tiên trong DB
            const categories = await managerModel.getCategory();
            res.render("admin/manager_category", { categories: categories });
        } catch (err) {
            console.error("Lỗi khi lấy dữ liệu người dùng:", err);

            // Kiểm tra nếu lỗi là "errGetData"
            if (err.result === "errGetData") {
                return res.render("admin/manager_category", { categories: [] });
            }

            // Nếu là lỗi khác, trả về trang lỗi
            res.status(500).send("Lỗi server");
        }
    },

    // Hiển thị trang thêm danh mục
    renderViewAddCategory: async (req, res) => {
        res.render("admin/add_category");
    },

    // Thêm 1 danh mục mới
    addCategory: async (req, res) => {
        try {
            // Kiểm tra file có tồn tại
            if (!req.file) {
                return res.status(400).json({ result: "errUpload", message: "Không có file được upload!" });
            }

            // Lấy dữ liệu danh mục
            const { categoryName, description } = req.body;

            // Kiểm tra dữ liệu
            if (!categoryValidate.isValidCategoryName(categoryName) || !categoryValidate.isValidDescription(description)) {
                return res.status(400).json({ result: "errUpload", message: "Dữ liệu không hợp lệ" });
            }

            // Link ảnh
            const img = `/uploads/${req.file.filename}`;

            // Thêm danh mục
            const result = await managerModel.addCategory(categoryName, description, img);

            if (result) {
                // Lưu lịch sử truy cập
                await managerModel.addHistory(req.session.user.ID, "add", `Danh mục`, `Đã thêm danh mục: "${categoryName}"`);

                return res.status(200).json({ result: true, message: "Thêm thành công!" });
            }
        } catch (error) {
            if (error.result == "errAddData") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Xóa 1 danh mục
    delCategory: async (req, res) => {
        try {
            const { categoryID } = req.body;

            const result = await managerModel.delCategory(categoryID);

            if (result) {
                // Lưu lịch sử truy cập
                await managerModel.addHistory(req.session.user.ID, "delete", `Danh mục`, `Đã xóa danh mục (ID: ${categoryID})`);

                return res.status(200).json({ result: true, message: "Xóa thành công!" });
            }

        } catch (error) {
            if (error.result == "errDel") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Hiển thị view chỉnh sửa danh mục
    renderViewEditCategory: async (req, res) => {
        try {
            const id = req.query.id;

            // Lấy user theo ID
            const category = await managerModel.getAnyCategory(id);
            res.render("admin/edit_category", { category: category });
        } catch (err) {
            console.error("Lỗi khi lấy dữ liệu người dùng:", err);

            // Kiểm tra nếu lỗi là "errGetData"
            if (err.result === "errGetData") {
                return res.render("admin/edit_category", { category: [] });
            }

            // Nếu là lỗi khác, trả về trang lỗi
            res.status(500).send("Lỗi server");
        }
    },

    // Chỉnh sửa 1 danh mục mới
    editCategory: async (req, res) => {
        try {
            // Lấy id danh mục
            const { id } = req.query;

            // Lấy dữ liệu danh mục
            const { categoryName, description } = req.body;

            // Kiểm tra ảnh
            let img = null;

            if (!req.file) {
                img = null;
            } else {
                img = `/uploads/${req.file.filename}`;
            }

            // Kiểm tra dữ liệu
            if (!categoryValidate.isValidCategoryName(categoryName) || !categoryValidate.isValidDescription(description)) {
                return res.status(400).json({ result: "errUpload", message: "Dữ liệu không hợp lệ" });
            }

            // Thêm danh mục
            const result = await managerModel.editCategory(categoryName, description, img, id);

            if (result) {
                // Lưu lịch sử truy cập
                await managerModel.addHistory(req.session.user.ID, "edit", `Danh mục (ID: ${id})`, `Đã cập nhật danh mục (ID: ${id})`);
                return res.status(200).json({ result: true, message: "Cập nhật thành công!" });
            }
        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Xử lý timg kiếm
    searchCategory: async (req, res) => {
        try {
            // Lấy dữ liệu
            const { key } = req.body;

            // Thực hiện truy vẫn
            const result = await managerModel.searchCategory(key);

            if (result) {
                return res.status(200).json({ result: true, categories: result, message: "Tìm kiếm thành công!" });
            }

        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // =======QUẢN LÝ BÀI VIẾT=======
    // Hiển thị trang quản lý bài viết
    renderViewPost: async (req, res) => {
        try {
            const posts = await managerModel.getPosts();

            res.render("admin/manager_post", { posts: posts });

        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Hiển thị trang thêm bài viết
    renderViewAddPost: async (req, res) => {
        const categories = await managerModel.getCategory();
        res.render("admin/add_posts", { categories: categories });
    },

    // Xử lý upload ảnh TinyMCE
    uploadTinyMCE: (req, res) => {
        let link = `/uploads/${req.file.filename}`;
        return res.json({ "location": link })
    },

    // Xử lý thêm bài viết mới
    addPost: async (req, res) => {
        try {
            // Lấy dữ liệu từ req.body
            const { title, description, status, category, province, content } = req.body;

            // Kiểm tra nếu không có file ảnh bìa
            if (!req.file) {
                return res.status(400).json({ result: "errData", message: "Ảnh bìa là bắt buộc" });
            }

            const thumbnail = '/uploads/' + req.file.filename;

            // Kiểm tra các trường bắt buộc
            if (!title || !description || !category || !content) {
                return res.status(400).json({ result: "errData", message: "Thiếu thông tin bài viết" });
            }

            // Kiểm tra status hợp lệ
            const validStatus = ["public", "private"];
            if (!validStatus.includes(status)) {
                return res.status(400).json({ result: "errData", message: "Trạng thái không hợp lệ" });
            }

            // Danh sách tỉnh hợp lệ (ví dụ)
            if (province && province.length == 0 || province.length > 100) {
                return res.status(400).json({ result: "errData", message: "Tỉnh không hợp lệ" });
            }

            // Thực hiện thêm dữ liệu vào database
            const result = await managerModel.addPosts(title, description, category, thumbnail, content, req.session.user.ID, status, province);

            if (result) {
                // Lưu lịch sử truy cập
                await managerModel.addHistory(req.session.user.ID, "add", `Bài viết`, `Đã thêm bài viết: "${title}"`);

                return res.status(200).json({ result: true, categories: result, message: "Thêm bài viết thành công!" });
            }
        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Xóa bài viết
    delPosts: async (req, res) => {
        try {
            const { id } = req.body;

            // Thực hiện xóa
            const result = await managerModel.delPosts(id);

            if (result) {
                // Lưu lịch sử truy cập
                await managerModel.addHistory(req.session.user.ID, "delete", `Bài viết`, `Đã xóa bài viết (ID: ${id})`);

                return res.status(200).json({ result: true, categories: result, message: "Xóa bài viết thành công!" });
            }
        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Hiển thị giao diện trang sửa bài viết
    renderViewEditPost: async (req, res) => {
        try {
            const { id } = req.query;
            const post = await managerModel.getAnyPost(id);
            const categories = await managerModel.getCategory();

            res.render("admin/edit_post", { post: post, categories: categories });

        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Chỉnh sửa bài viết
    editPost: async (req, res) => {
        try {
            // Lấy dữ liệu từ req.body
            const { title, description, status, category, province, content } = req.body;

            // ID
            const { id } = req.query;

            // Biến lưu ảnh thumnail
            let thumbnail = null;

            // Kiểm tra nếu không có file ảnh bìa
            if (req.file) {
                thumbnail = '/uploads/' + req.file.filename;
            }

            // Kiểm tra các trường bắt buộc
            if (!title || !description || !category || !content) {
                return res.status(400).json({ result: "errData", message: "Thiếu thông tin bài viết" });
            }

            // Kiểm tra status hợp lệ
            const validStatus = ["public", "private"];
            if (!validStatus.includes(status)) {
                return res.status(400).json({ result: "errData", message: "Trạng thái không hợp lệ" });
            }

            // Danh sách tỉnh hợp lệ (ví dụ)
            if (province && province.length == 0 || province.length > 100) {
                return res.status(400).json({ result: "errData", message: "Tỉnh không hợp lệ" });
            }

            // Thực hiện thêm dữ liệu vào database
            const result = await managerModel.editPost(title, description, category, thumbnail, content, status, province, id);

            if (result) {
                // Lưu lịch sử truy cập
                await managerModel.addHistory(req.session.user.ID, "edit", `Bài viết`, `Đã cập nhật bài viết (ID: ${id})`);

                return res.status(200).json({ result: true, categories: result, message: "Cập nhật bài viết thành công!" });
            }

        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Tìm kiếm bài viết
    searchPost: async (req, res) => {
        try {
            const { key, status, categoryName } = req.body;

            // Biến lưu dữ liệu
            let result = null;

            // Thực hiện truy vẫn
            if (categoryName == "highlighted") {
                result = await managerModel.getHotPost(key, status);
            } else {
                result = await managerModel.searchPost(key, status, categoryName);
            }

            // console.log(result)

            if (result) {
                return res.status(200).json({ result: result, message: "Tìm kiếm thành công" })
            }
        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            console.log(error)

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Cập nhật bài viết nổi bật
    updateHotPost: async (req, res) => {
        try {
            const { id } = req.body;

            // Thực hiện cập nhật
            const result = await managerModel.updateHotPost(id);

            if (result) {
                return res.status(200).json({ result: true, categories: result, message: "Cập nhật bài viết nổi bật thành công!" });
            }
        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // XỬ LÝ BÌNH LUẬN
    // Hiển thị bình luận
    renderViewComments: async (req, res) => {
        const { id } = req.query;

        // Lấy danh sách bình luận
        const comments = await commentModel.getCommentsByPostId(id);

        // Lấy thông tin bài viết
        const post = await managerModel.getAnyInfoPost(id);

        res.render("admin/manager_comments", {
            comments: comments,
            post: post
        });
    },

    // XỬ LÝ LỊCH SỬ TRUY CẬP
    renderViewsHistory: async (req, res) => {
        const historys = await managerModel.getHistory();
        const admins = await managerModel.getAdmins();

        res.render("admin/manager_history", {
            historys: historys,
            admins: admins
        });
    },

    // Xóa lịch sử
    delHistory: async (req, res) => {
        try {
            const { id } = req.body;

            // Thực hiện xóa
            const result = await managerModel.delHistory(id);

            if (result) {
                return res.status(200).json({ result: true, message: "Xóa lịch sử thành cong" });
            }
        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Tìm kiếm lịch sử
    searchHistory: async (req, res) => {
        try {
            const { logSearchInput, actionFilter, entityFilter, adminFilter } = req.body;

            // Thực hiện tìm kiếm
            const result = await managerModel.searchHistory(logSearchInput, actionFilter, entityFilter, adminFilter);

            if (result) {
                return res.status(200).json({ result: result, email: req.session.user.Email, message: "Tìm kiếm lịch sử thành cong" });
            }
        } catch (error) {
            if (error.result == "errDB") {
                return error;
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // XỬ LÝ DỌN DẸP BỘ NHỚ (XÓ ẢNH TRONG UPLOADS)
    cleanUploads: async (req, res) => {
        try {
            const uploadsDir = "./uploads"; // Đường dẫn thư mục uploads

            // Lấy danh sách ảnh từ database
            const images = await managerModel.getAllImage();

            // Lấy danh sách tên file ảnh
            const imageFiles = images.flatMap(img => {
                const files = [];

                // Lấy tên file từ Image
                if (img.Image) {
                    files.push(path.basename(img.Image));
                }

                // Kiểm tra nếu Content chứa nhiều thẻ <img>, trích xuất tất cả ảnh
                if (img.Content) {
                    const regexAll = /<img[^>]+src=["'](?:\.\.\/)*uploads\/([^"']+)["']/g;
                    let match;
                    while ((match = regexAll.exec(img.Content)) !== null) {
                        files.push(match[1]); // match[1] chứa tên file ảnh
                    }
                }

                return files;
            });

            console.log("Danh sách file hợp lệ:", imageFiles);

            // Đọc danh sách file trong thư mục uploads
            fs.readdir(uploadsDir, async (err, files) => {
                if (err) {
                    return res.status(500).json({ result: false, message: "Lỗi khi đọc thư mục!" });
                }

                let totalSize = 0;
                let deletePromises = files.map(async (file) => {
                    if (!imageFiles.includes(file)) { // Nếu file không có trong DB
                        const filePath = path.join(uploadsDir, file);

                        try {
                            const stats = await fs.promises.stat(filePath); // Lấy thông tin file trước khi xóa
                            totalSize += stats.size;
                            await fs.promises.unlink(filePath); // Xóa file
                            console.log(`Đã xóa file không dùng: ${file}`);
                        } catch (err) {
                            console.error(`Lỗi khi xử lý file ${file}:`, err);
                        }
                    }
                });

                await Promise.all(deletePromises); // Chờ tất cả file được xử lý

                // Format dung lượng file đã xóa
                let formattedSize;
                if (totalSize < 1024) {
                    formattedSize = `${totalSize} B`;
                } else if (totalSize < 1024 * 1024) {
                    formattedSize = `${(totalSize / 1024).toFixed(2)} KB`;
                } else {
                    formattedSize = `${(totalSize / (1024 * 1024)).toFixed(2)} MB`;
                }

                res.json({ result: true, formattedSize: formattedSize, message: "Đã xóa các file không dùng!" });
            });

        } catch (error) {
            console.error("Lỗi hệ thống:", error);
            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    }
}

module.exports = managerController;