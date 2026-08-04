const authModel = require("../models/authModel")
const bcrypt = require("bcrypt");
const sendMail = require("../config/mailConfig");
const crypto = require("crypto"); // Tạo mật khẩu ngẫu nhiên

// Xử lý dữ liệu người dùng gửi đến server
const userValidate = require("../validation/userValidate");

const authController = {
    // Đăng nhập
    login: async (req, res) => {
        try {
            // Lấy dữ liệu từ người dùng
            const { "login-email": email, "login-password": password } = req.body;

            // Kiểm tra dữ liệu đầu vào mà người 
            if (!userValidate.isValidEmail(email) || !userValidate.isValidPassword(password)) {
                return res.status(401).json({ result: false, message: "Dữ liệu không hợp lệ!" });
            }

            // Tìm user theo email
            const user = await authModel.login(email);

            // Kiểm tra tài khoản có bị khóa không
            if (user.Status == "blocked") {
                // Lưu tài khoản bị khóa với session
                req.session.blocked = true;
                
                return res.status(401).json({ result: "accBlock", message: "Tài khoản bị khóa!" });
            }

            // Kiểm tra mật khẩu
            const isMatch = await bcrypt.compare(password, user.PasswordHash);
            if (!isMatch) {
                return res.status(401).json({ result: false, message: "Mật khẩu không chính xác!" });
            }

            // Xóa HashPassword trước khi lưu session
            delete user.PasswordHash

            // Lưu user vào session
            req.session.user = user

            // Chuyển đến trang người dùng
            if (user.Role == "user") {
                // Phản hồi về người dùng
                return res.status(200).json({ result: "user", message: "Đăng nhập thành công!" });
            }

            if (user.Role == "admin") {
                // Phản hồi về người dùng 
                return res.status(200).json({ result: "admin", message: "Đăng nhập thành công!" });
            }
        } catch (error) {
            return res.status(500).json({ result: false, message: "Lỗi server!" });
        }
    },

    // Tạo mật khẩu ngẫu nhiên
    generateAndHashPassword: async (length = 12) => {
        // Tạo mật khẩu ngẫu nhiên
        const plainPassword = crypto.randomBytes(length).toString("hex").slice(0, length);

        // Hash mật khẩu với bcrypt
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

        return hashedPassword;
    },

    // Đăng nhập bằng Google
    loginGoogle: async (req, res) => {
        // Thông tin người dùng tù Google cung cấp
        const infoUser = req.session.passport.user._json;

        // Trích xuất dữ liệu
        const email = infoUser.email;
        const fullName = infoUser.name;
        const avatar = infoUser.picture;

        // Tạo và mã hóa mật khẩu
        const hashedPassword = await authController.generateAndHashPassword();

        // Kiểm tra người dùng có tồn tại chưa
        const user = await authModel.getAnyUser(email);

        // Nếu có lưu thông tin vào session không thêm mới tài khoản
        if (user.length > 0) {

            // Kiểm tra tài khoản cô bị khóa chưa
            if (user[0].Status == "blocked") {
                
                // Lưu tài khoản bị khóa với session
                req.session.blocked = true;

                return res.redirect("/blocked");
            }

            req.session.user = user[0]; // Lưu thông tin người dùng vào session
            delete req.session.passport; // Xóa session passport

            // Kiểm tra tài khoản cô bị khóa chưa
            if (user[0].Role == "admin") {
                return res.redirect("/admin?month=" + (new Date().getMonth() + 1) + "&year=" + new Date().getFullYear()); // Trang admin
            }

            // Kiểm tra tài khoản cô bị khóa chưa
            if (user[0].Role == "user") {
                return res.redirect("/");
            }
        } else {
            // Thêm tài khoản vào db
            try {
                await authModel.register(fullName, email, hashedPassword, avatar);
            } catch (error) {
                console.log(error);
            }

            // Kiểm tra người dùng có tồn tại chưa
            const user = await authModel.getAnyUser(email);

            // Lưu thông tin người dùng vào session
            if (user.length > 0) {
                // Lưu thông tin người dùng vào session
                delete req.session.passport;
                req.session.user = user[0];
            }

            res.redirect('/');
        }
    },

    // Đăng ký
    register: async (req, res) => {
        try {
            // Lấy dữ liệu từ người dùng
            const {
                "register-email": email,
                "register-name": name,
                "register-password": password
            } = req.body;

            // Kiểm tra dữ liệu đầu vào
            if (!userValidate.isValidFullName(name) || !userValidate.isValidEmail(email) || !userValidate.isValidPassword(password)) {
                return res.status(400).json({ result: false, message: "Lỗi dữ liệu!" });
            }

            // Kiểm tra email có tồn tại không
            await authModel.checkMail(email);

            // Mã hóa mật khẩu
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);

            // Lưu thông tin đăng ký vào session
            req.session.register = {
                name: name,
                email: email,
                password: hashedPassword
            };

            // Tạo mã xác nhận ngẫu nhiên 6 chữ số
            const codeRegister = Math.floor(100000 + Math.random() * 900000);

            // Lưu mã xác nhận vào session
            req.session.codeRegister = codeRegister;

            // Lưu thời gian gửi mã vào sesion
            req.session.lastSendCodeRegister = Date.now();

            // Gửi mail xác nhận
            const html = `
                        <!DOCTYPE html>
                        <html lang="vi">
                        <head>
                        <meta charset="UTF-8">
                        <title>Xác nhận tài khoản - GoVie</title>
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <style>
                            body {
                            margin: 0;
                            padding: 0;
                            background: #e9ecef;
                            font-family: 'Roboto', sans-serif;
                            color: #333;
                            }
                            .container {
                            max-width: 600px;
                            margin: 30px auto;
                            background: #fff;
                            border-radius: 10px;
                            border: 1px solid #4F46E5;
                            overflow: hidden;
                            }
                            .header {
                            background: #4f46e5;
                            text-align: center;
                            padding: 40px;
                            color: #fff;
                            }
                            .header h1 {
                            margin: 0;
                            font-size: 36px;
                            font-weight: 700;
                            letter-spacing: 1px;
                            }
                            .content {
                            padding: 30px;
                            text-align: center;
                            }
                            .content h2 {
                            font-size: 28px;
                            margin-bottom: 20px;
                            }
                            .content p {
                            font-size: 16px;
                            line-height: 1.6;
                            margin: 10px 0;
                            color: #666;
                            }
                            .code-box {
                            display: inline-block;
                            background: #f0f4ff;
                            border: 2px dashed #4f46e5;
                            color: #4f46e5;
                            font-size: 32px;
                            font-weight: bold;
                            padding: 20px 40px;
                            border-radius: 8px;
                            letter-spacing: 4px;
                            margin: 30px 0;
                            }
                            .footer {
                            background: #f8fafc;
                            text-align: center;
                            padding: 20px;
                            font-size: 14px;
                            color: #888;
                            }
                            .footer a {
                            color: #4f46e5;
                            text-decoration: none;
                            font-weight: 600;
                            }
                            @media only screen and (max-width: 600px) {
                            .container {
                                margin: 20px;
                            }
                            .header h1 {
                                font-size: 28px;
                            }
                            .content h2 {
                                font-size: 24px;
                            }
                            .code-box {
                                font-size: 28px;
                                padding: 15px 30px;
                            }
                            }
                        </style>
                        </head>
                        <body>
                        <div class="container">
                            <div class="header">
                            <h1>GoVie</h1>
                            </div>
                            <div class="content">
                            <h2>Chào mừng bạn!</h2>
                            <p>Cảm ơn bạn đã đăng ký tài khoản tại GoVie. Để hoàn tất quá trình, vui lòng nhập mã xác nhận bên dưới:</p>
                            <div class="code-box">${codeRegister}</div>
                            <p>Nếu bạn không đăng ký, hãy bỏ qua email này.</p>
                            <p>Trân trọng,<br>Đội ngũ GoVie</p>
                            </div>
                            <div class="footer">
                            <p>© 2025 GoVie. Bảo lưu mọi quyền. <a href="https://govie.com">GoVie</a></p>
                            </div>
                        </div>
                        </body>
                        </html>
                        `;

            // Tiến hành gửi mail
            const result = await sendMail(email, "Mã xác nhận GoVie", html);

            // Xử lý kết quả gửi mail
            if (result.result) {
                return res.status(200).json({ result: true, message: "Đã gửi mã xác nhận!" });
            } else {
                return res.status(400).json({ result: false, message: "Lỗi gửi mã xác nhận!" });
            }

        } catch (error) {
            console.error("Lỗi đăng ký:", error);

            if (error.result === "errEmail") {
                return res.status(400).json({ result: "errEmail", message: "Lỗi email" });
            }

            if (error.result === "errInsert") {
                return res.status(400).json({ result: "errInsert", message: "Lỗi thêm dữ liệu vào DB" });
            }

            return res.status(500).json({ result: false, message: "Lỗi máy chủ!" });
        }
    },

    // Đăng xuất
    logout: (req, res) => {
        req.session.destroy((err) => {
            if (err) {
                console.log(err);
                return res.json({ result: false, message: "Lỗi khi đăng xuất: " + err });
            }
            res.redirect('/'); // Chuyển hướng về trang chủ
        });
    },

    // Xác minh mã và thêm tài khoản vào db
    verify: async (req, res) => {

        if (req.body.key == "forgot") {
            const verifyCode = req.body.data["verification-code"];

            // Kiểm tra code có hợp lệ không
            if (verifyCode.length === 0 || !/^\d+$/.test(verifyCode)) {
                res.status(400).json({ result: "verifyCodeErr", message: "Mã không hợp lệ" });
                return;
            }

            // Kiểm tra mã còn hiệu lực không
            if (Date.now() - req.session.lastSendCodeForgot > 60000) {
                res.status(400).json({ result: "verifyCodeErr", message: "Mã không hợp lệ" });
                return;
            }

            // Kiểm tra mã có đúng không
            if (verifyCode != req.session.codeForgot) {
                res.status(400).json({ result: "verifyCodeErr", message: "Mã không hợp lệ" });
                return;
            }

            // Kiểm tra email có tồn tại không
            if (!req.session.emailForgot) {
                return res.status(400).json({ result: "errData", message: "Dữ liệu không hợp lệ" });
            }

            return res.status(200).json({ result: true, message: "Xác nhận thành công!" });

        } else if (req.body.key == "register") {
            try {
                const verifyCode = req.body.data["verification-code"];

                // Kiểm tra code có hợp lệ không
                if (verifyCode.length === 0 || !/^\d+$/.test(verifyCode)) {
                    res.status(400).json({ result: "verifyCodeErr", message: "Mã không hợp lệ" });
                    return;
                }

                // Kiểm tra mã còn hiệu lực không
                if (Date.now() - req.session.lastSendCodeRegister > 60000) {
                    res.status(400).json({ result: "verifyCodeErr", message: "Mã không hợp lệ" });
                    return;
                }

                // Kiểm tra mã có đúng không
                if (verifyCode != req.session.codeRegister) {
                    res.status(400).json({ result: "verifyCodeErr", message: "Mã không hợp lệ" });
                    return;
                }

                // Kiểm tra dữ liệu có tồn tại
                if (!req.session.register) {
                    res.status(400).json({ result: "errData", message: "Dữ liệu không hợp lệ" });
                    return;
                }

                // Lấy dữ liệu từ session ra
                const email = req.session.register.email
                const name = req.session.register.name
                const password = req.session.register.password

                // Thêm vào db
                const result = await authModel.register(name, email, password);

                if (result) {
                    res.status(200).json({ result: true, message: "Thêm tài khoản thành công!" });
                    return;
                }

            } catch (error) {
                if (error.result == "errInsert") {
                    res.status(400).json({ result: "errInsert", message: "Lỗi khi thêm tài khoản" });
                    return;
                }

                res.status(500).json({ result: "errSystem", message: "Lỗi hệ thống" });
                return;
            }
        }
    },

    // Hàm gửi lại mã xác nhận cho chức năng đăng ký
    resendCode: async (req, res) => {
        try {
            const { resend } = req.query;

            // Lấy giá trị lastSendCodeRegister, nếu chưa có thì mặc định là 0
            const lastSendCodeRegister = req.session.lastSendCodeRegister || 0;

            // Lấy giá trị lastSendCodeRegister, nếu chưa có thì mặc định là 0
            const lastSendCodeForgot = req.session.lastSendCodeForgot || 0;

            // Kiểm tra query param 'resend'
            if (resend && resend === 'register' && Date.now() - lastSendCodeRegister > 60000) {
                // Kiểm tra dữ liệu đăng ký trong session có tồn tại hay không
                if (!req.session.register) {
                    return res.status(400).json({ result: false, message: "Không tìm thấy thông tin đăng ký!" });
                }

                // Tạo mã xác nhận ngẫu nhiên 6 chữ số
                const codeRegister = Math.floor(100000 + Math.random() * 900000);

                // Lưu mã xác nhận vào session
                req.session.codeRegister = codeRegister;

                // Lưu thời gian gửi mã vào sesion
                req.session.lastSendCodeRegister = Date.now();

                // Gửi mail xác nhận
                const html = `
                            <!DOCTYPE html>
                            <html lang="vi">
                            <head>
                            <meta charset="UTF-8">
                            <title>Xác nhận tài khoản - GoVie</title>
                            <meta name="viewport" content="width=device-width, initial-scale=1.0">
                            <style>
                                body {
                                margin: 0;
                                padding: 0;
                                background: #e9ecef;
                                font-family: 'Roboto', sans-serif;
                                color: #333;
                                }
                                .container {
                                max-width: 600px;
                                margin: 30px auto;
                                background: #fff;
                                border-radius: 10px;
                                border: 1px solid #4F46E5;
                                overflow: hidden;
                                }
                                .header {
                                background: #4f46e5;
                                text-align: center;
                                padding: 40px;
                                color: #fff;
                                }
                                .header h1 {
                                margin: 0;
                                font-size: 36px;
                                font-weight: 700;
                                letter-spacing: 1px;
                                }
                                .content {
                                padding: 30px;
                                text-align: center;
                                }
                                .content h2 {
                                font-size: 28px;
                                margin-bottom: 20px;
                                }
                                .content p {
                                font-size: 16px;
                                line-height: 1.6;
                                margin: 10px 0;
                                color: #666;
                                }
                                .code-box {
                                display: inline-block;
                                background: #f0f4ff;
                                border: 2px dashed #4f46e5;
                                color: #4f46e5;
                                font-size: 32px;
                                font-weight: bold;
                                padding: 20px 40px;
                                border-radius: 8px;
                                letter-spacing: 4px;
                                margin: 30px 0;
                                }
                                .footer {
                                background: #f8fafc;
                                text-align: center;
                                padding: 20px;
                                font-size: 14px;
                                color: #888;
                                }
                                .footer a {
                                color: #4f46e5;
                                text-decoration: none;
                                font-weight: 600;
                                }
                                @media only screen and (max-width: 600px) {
                                .container {
                                    margin: 20px;
                                }
                                .header h1 {
                                    font-size: 28px;
                                }
                                .content h2 {
                                    font-size: 24px;
                                }
                                .code-box {
                                    font-size: 28px;
                                    padding: 15px 30px;
                                }
                                }
                            </style>
                            </head>
                            <body>
                            <div class="container">
                                <div class="header">
                                <h1>GoVie</h1>
                                </div>
                                <div class="content">
                                <h2>Chào mừng bạn!</h2>
                                <p>Cảm ơn bạn đã đăng ký tài khoản tại GoVie. Để hoàn tất quá trình, vui lòng nhập mã xác nhận bên dưới:</p>
                                <div class="code-box">${codeRegister}</div>
                                <p>Nếu bạn không đăng ký, hãy bỏ qua email này.</p>
                                <p>Trân trọng,<br>Đội ngũ GoVie</p>
                                </div>
                                <div class="footer">
                                <p>© 2025 GoVie. Bảo lưu mọi quyền. <a href="https://govie.com">GoVie</a></p>
                                </div>
                            </div>
                            </body>
                            </html>
                            `;

                // Tiến hành gửi mail
                const email = req.session.register.email;
                const result = await sendMail(email, "Mã xác nhận GoVie", html);

                if (result) {
                    return res.status(200).json({ result: true, message: "Email xác nhận đã được gửi lại thành công!" });
                } else {
                    return res.status(500).json({ result: false, message: "Gửi email xác nhận thất bại!" });
                }
            } else if (resend && resend === 'forgot' && Date.now() - lastSendCodeForgot > 60000) {
                // Kiểm tra dữ liệu đăng ký trong session có tồn tại hay không
                if (!req.session.emailForgot) {
                    return res.status(400).json({ result: false, message: "Không tìm thấy thông tin email!" });
                }

                // Tạo mã xác nhận ngẫu nhiên 6 chữ số
                const codeForgot = Math.floor(100000 + Math.random() * 900000);

                // Lưu mã xác nhận vào session
                req.session.codeForgot = codeForgot;

                // Lưu thời gian gửi mã vào sesion
                req.session.lastSendCodeForgot = Date.now();

                // Gửi mail xác nhận
                const html = `
                            <!DOCTYPE html>
                            <html lang="vi">
                            <head>
                            <meta charset="UTF-8">
                            <title>Xác nhận tài khoản - GoVie</title>
                            <meta name="viewport" content="width=device-width, initial-scale=1.0">
                            <style>
                                body {
                                margin: 0;
                                padding: 0;
                                background: #e9ecef;
                                font-family: 'Roboto', sans-serif;
                                color: #333;
                                }
                                .container {
                                max-width: 600px;
                                margin: 30px auto;
                                background: #fff;
                                border-radius: 10px;
                                border: 1px solid #4F46E5;
                                overflow: hidden;
                                }
                                .header {
                                background: #4f46e5;
                                text-align: center;
                                padding: 40px;
                                color: #fff;
                                }
                                .header h1 {
                                margin: 0;
                                font-size: 36px;
                                font-weight: 700;
                                letter-spacing: 1px;
                                }
                                .content {
                                padding: 30px;
                                text-align: center;
                                }
                                .content h2 {
                                font-size: 28px;
                                margin-bottom: 20px;
                                }
                                .content p {
                                font-size: 16px;
                                line-height: 1.6;
                                margin: 10px 0;
                                color: #666;
                                }
                                .code-box {
                                display: inline-block;
                                background: #f0f4ff;
                                border: 2px dashed #4f46e5;
                                color: #4f46e5;
                                font-size: 32px;
                                font-weight: bold;
                                padding: 20px 40px;
                                border-radius: 8px;
                                letter-spacing: 4px;
                                margin: 30px 0;
                                }
                                .footer {
                                background: #f8fafc;
                                text-align: center;
                                padding: 20px;
                                font-size: 14px;
                                color: #888;
                                }
                                .footer a {
                                color: #4f46e5;
                                text-decoration: none;
                                font-weight: 600;
                                }
                                @media only screen and (max-width: 600px) {
                                .container {
                                    margin: 20px;
                                }
                                .header h1 {
                                    font-size: 28px;
                                }
                                .content h2 {
                                    font-size: 24px;
                                }
                                .code-box {
                                    font-size: 28px;
                                    padding: 15px 30px;
                                }
                                }
                            </style>
                            </head>
                            <body>
                            <div class="container">
                                <div class="header">
                                <h1>GoVie</h1>
                                </div>
                                <div class="content">
                                <h2>Chào mừng bạn!</h2>
                                <p>Cảm ơn bạn đã đăng ký tài khoản tại GoVie. Để hoàn tất quá trình, vui lòng nhập mã xác nhận bên dưới:</p>
                                <div class="code-box">${codeForgot}</div>
                                <p>Nếu bạn không đăng ký, hãy bỏ qua email này.</p>
                                <p>Trân trọng,<br>Đội ngũ GoVie</p>
                                </div>
                                <div class="footer">
                                <p>© 2025 GoVie. Bảo lưu mọi quyền. <a href="https://govie.com">GoVie</a></p>
                                </div>
                            </div>
                            </body>
                            </html>
                            `;

                // Tiến hành gửi mail
                const email = req.session.emailForgot;
                const result = await sendMail(email, "Mã xác nhận GoVie", html);

                if (result) {
                    return res.status(200).json({ result: true, message: "Email xác nhận đã được gửi lại thành công!" });
                } else {
                    return res.status(500).json({ result: false, message: "Gửi email xác nhận thất bại!" });
                }
            } else {
                // Nếu không có query 'resend=register', trả về lỗi hoặc xử lý logic khác
                return res.status(400).json({ result: false, message: "Tham số không hợp lệ!" });
            }
        } catch (error) {
            console.error(error);
            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Quên mật khẩu
    forgotPassword: async (req, res) => {
        try {
            const { "forgot-email": email } = req.body;

            // Kiểm tra email có hợp lệ không
            if (!userValidate.isValidEmail(email)) {
                return res.status(400).json({ result: "errEmail", message: "Email không hợp lệ!" });
            }

            // Kiểm tra email có tồn tại trong db không
            await authModel.login(email);

            // Lưu email vào session
            req.session.emailForgot = email;

            // Tạo mã xác nhận ngẫu nhiên 6 chữ số
            const codeForgot = Math.floor(100000 + Math.random() * 900000);

            // Lưu mã xác nhận vào session
            req.session.codeForgot = codeForgot;

            // Lưu thời gian gửi mã vào sesion
            req.session.lastSendCodeForgot = Date.now();

            // Gửi mail xác nhận
            const html = `
                        <!DOCTYPE html>
                        <html lang="vi">
                        <head>
                        <meta charset="UTF-8">
                        <title>Đặt lại mật khẩu - GoVie</title>
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <style>
                            body {
                            margin: 0;
                            padding: 0;
                            background: #e9ecef;
                            font-family: 'Roboto', sans-serif;
                            color: #333;
                            }
                            .container {
                            max-width: 600px;
                            margin: 30px auto;
                            background: #fff;
                            border-radius: 10px;
                            border: 1px solid #4F46E5;
                            overflow: hidden;
                            }
                            .header {
                            background: #4f46e5;
                            text-align: center;
                            padding: 40px;
                            color: #fff;
                            }
                            .header h1 {
                            margin: 0;
                            font-size: 36px;
                            font-weight: 700;
                            letter-spacing: 1px;
                            }
                            .content {
                            padding: 30px;
                            text-align: center;
                            }
                            .content h2 {
                            font-size: 28px;
                            margin-bottom: 20px;
                            }
                            .content p {
                            font-size: 16px;
                            line-height: 1.6;
                            margin: 10px 0;
                            color: #666;
                            }
                            .code-box {
                            display: inline-block;
                            background: #f0f4ff;
                            border: 2px dashed #4f46e5;
                            color: #4f46e5;
                            font-size: 32px;
                            font-weight: bold;
                            padding: 20px 40px;
                            border-radius: 8px;
                            letter-spacing: 4px;
                            margin: 30px 0;
                            }
                            .footer {
                            background: #f8fafc;
                            text-align: center;
                            padding: 20px;
                            font-size: 14px;
                            color: #888;
                            }
                            .footer a {
                            color: #4f46e5;
                            text-decoration: none;
                            font-weight: 600;
                            }
                            @media only screen and (max-width: 600px) {
                            .container {
                                margin: 20px;
                            }
                            .header h1 {
                                font-size: 28px;
                            }
                            .content h2 {
                                font-size: 24px;
                            }
                            .code-box {
                                font-size: 28px;
                                padding: 15px 30px;
                            }
                            }
                        </style>
                        </head>
                        <body>
                        <div class="container">
                            <div class="header">
                            <h1>GoVie</h1>
                            </div>
                            <div class="content">
                            <h2>Đặt lại mật khẩu</h2>
                            <p>Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
                            <p>Vui lòng sử dụng mã xác nhận bên dưới để tiếp tục:</p>
                            <div class="code-box">${codeForgot}</div>
                            <p>Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.</p>
                            <p>Trân trọng,<br>Đội ngũ GoVie</p>
                            </div>
                            <div class="footer">
                            <p>© 2025 GoVie. Bảo lưu mọi quyền. <a href="https://govie.com">GoVie</a></p>
                            </div>
                        </div>
                        </body>
                        </html>
                        `;

            // Tiến hành gửi mail
            const result = await sendMail(email, "Mã xác nhận GoVie", html);

            if (result) {
                return res.status(200).json({ result: true, message: "Đã gửi mã xác nhận!" });
            }

        } catch (error) {
            if (error.result == "errEmail") {
                return res.status(400).json({ result: "errEmail", message: "Email không hợp lệ!" });
            }

            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    },

    // Đổi mật khẩu
    changePassword: async (req, res) => {
        try {
            // Lấy dữ liệu từ request body
            const { "new-password": newPassword, "confirm-new-password": confirmNewPassword } = req.body;

            // Kiểm tra mật khẩu có hợp lệ không
            if (!userValidate.isValidPassword(newPassword)) {
                return res.status(400).json({ result: "errPassword", message: "Mật khẩu không hợp lệ. Mật khẩu phải từ 6 ký tự trở lên, chứa ít nhất 1 chữ hoa, 1 chữ thường và 1 ký tự đặc biệt." });
            }

            // Kiểm tra mật khẩu nhập lại có khớp không
            if (newPassword !== confirmNewPassword) {
                return res.status(400).json({ result: "errConfirmPassword", message: "Mật khẩu nhập lại không khớp." });
            }

            // Kiểm tra email có tồn tại trong session không
            const email = req.session.emailForgot;

            if (!email) {
                return res.status(400).json({ result: "errSession", message: "Không tìm thấy thông tin email trong phiên làm việc." });
            }

            // Mã hóa mật khẩu
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

            // Thực hiện cập nhật mật khẩu
            const result = await authModel.changePassword(email, hashedPassword);

            if (result) {
                return res.status(200).json({ result: true, message: "Cập nhật mật khẩu thành công!" });
            }

            // Nếu cập nhật thất bại do lỗi không mong muốn
            return res.status(500).json({ result: false, message: "Không thể cập nhật mật khẩu. Vui lòng thử lại." });

        } catch (error) {
            console.error("Lỗi trong quá trình đổi mật khẩu:", error);
            return res.status(500).json({ result: false, message: "Lỗi hệ thống. Vui lòng thử lại sau." });
        }
    }
}

module.exports = authController