const postModel = require("../models/postModel");
const sendMail = require("../config/mailConfig");
const userValidate = require("../validation/userValidate");

const siteController = {
    // Hiển thị trang home (User)
    renderHomeUser: async (req, res) => {

        // Biến lưu trữ bài viết hot
        let hotPosts = [];
        let posts = [];

        try {
            // Kiểm tra người dùng có tồn tại không
            if (req.session.user && req.session.user.Role == "admin") {
                // Lấy bài viết cho phần silder
                hotPosts = await postModel.getHotPostForAdmin();

                // Lấy 3 bài viết cơ bản cho mỗi danh mục
                posts = await postModel.getPostsForAdmin();

                console.log("DATA POSTS: ", posts);
            } else {
                // Lấy bài viết cho phần silder
                hotPosts = await postModel.getHotPost();

                // Lấy 4 bài viết cơ bản cho mỗi danh mục
                posts = await postModel.getAllPosts();

                console.log("DATA POSTS: ", posts);
            }
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu trang chủ:", error);
            hotPosts = [];
            posts = [];
        }

        res.render('user/home', { posts: posts || [], hotPosts: hotPosts || [] });
    },

    // Tuyến đường trang about
    renderAbout: (req, res) => {
        res.render('user/about')
    },

    // Tuyến đường trang liên hệ
    renderContect: (req, res) => {
        res.render('user/contact')
    },

    // Xử lý gửi liên hệ
    postContact: async (req, res) => {
        try {
            // Lấy thống tin người gửi
            const { name, email, message } = req.body;

            // Kiểm tra dữ liệu người gửi
            if (!name || !email || !message) {
                return res.status(400).json({ result: false, message: "Vui lý nhập thống tin người gửi!" });
            }

            // Kiểm tra dữ liệu người gửi
            if (!userValidate.isValidFullName(name) || !userValidate.isValidEmail(email) || message.length < 3) {
                return res.status(400).json({ result: false, message: "lỗi dữ liệu" });
            }

            // Tạo nội dung email dạng HTML
            const content = `
                <!DOCTYPE html>
                <html lang="vi">
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.6;
                            color: #333;
                            background-color: #f5f5f5;
                            margin: 0;
                            padding: 0;
                        }
                        .container {
                            max-width: 600px;
                            margin: 20px auto;
                            border: 1px solid #ddd;
                            border-radius: 10px;
                            background-color: #fff;
                            overflow: hidden;
                        }
                        .header {
                            background-color: #0056d2; /* Màu xanh dương giống trong hình */
                            color: white;
                            padding: 15px;
                            text-align: center;
                            font-size: 1.5rem;
                            font-weight: bold;
                        }
                        .content {
                            padding: 20px;
                            text-align: center;
                        }
                        .content h2 {
                            color: #333;
                            font-size: 1.8rem;
                            margin-bottom: 10px;
                        }
                        .content p {
                            margin: 10px 0;
                            color: #555;
                        }
                        .info-box {
                            background-color: #f9f9f9;
                            border: 1px solid #ddd;
                            border-radius: 5px;
                            padding: 15px;
                            margin: 15px 0;
                            text-align: left;
                        }
                        .info-box p {
                            margin: 5px 0;
                        }
                        .label {
                            font-weight: bold;
                            color: #333;
                        }
                        .team {
                            font-style: italic;
                            margin-top: 20px;
                            color: #555;
                        }
                        .footer {
                            text-align: center;
                            font-size: 0.9rem;
                            color: #777;
                            padding: 10px;
                            border-top: 1px solid #eee;
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            GoVie
                        </div>
                        <div class="content">
                            <h2>Tin nhắn liên hệ mới!</h2>
                            <p>Bạn vừa nhận được một tin nhắn liên hệ từ người dùng</p>
                            <div class="info-box">
                                <p><span class="label">Họ và tên:</span> ${name}</p>
                                <p><span class="label">Email:</span> ${email}</p>
                                <p><span class="label">Lời nhắn:</span></p>
                                <p>${message}</p>
                            </div>
                            <p>Vui lòng kiểm tra và phản hồi người dùng trong thời gian sớm nhất.</p>
                            <p class="team">Trân trọng,<br>Hệ thống GoVie</p>
                        </div>
                        <div class="footer">
                            <p>© 2025 GoVie. Bảo lưu mọi quyền.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            // Gửi email (tham số 1 là gửi đến ai, tham số 2 la tên người gửi, tham số 3 là nội dung, tham số 4 la email người gửi)
            const result = await sendMail("conghoa247@gmail.com", "Thư liên hệ đến Govie", content, email);

            if (result.result) {
                res.status(200).json({ result: true, message: result.message });
            } else {
                res.status(400).json({ result: false, message: result.message });
            }
        } catch (error) {
            console.error(error);
            res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Tuyến đường trang hướng dẫn
    renderGuide: (req, res) => {
        res.render('user/guide')
    },

    // Tuyến đường trang điều khoản & chính sách bảo mật
    renderPolicy: (req, res) => {
        res.render('user/policy')
    },

    // Tuyến đường trang khóa tài khoản
    renderBlocked: (req, res) => {
        if (req.session.blocked) {
            res.render('partials/blocked');
        } else {
            res.render('partials/404');
        }
    },
}

module.exports = siteController;