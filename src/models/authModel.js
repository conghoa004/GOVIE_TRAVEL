const db = require("../config/dbConfig");
const bcrypt = require("bcrypt");

const authModel = {
    // Đăng nhập
    login: (email) => {
        return new Promise((resolve, reject) => {
            db.query(
                "SELECT `ID`, `FullName`, `Email`, `PasswordHash`, `Role`, `Status`, `Avatar` FROM `users` WHERE Email = ?",
                [email],
                (err, result) => {
                    if (err) {
                        return reject({ "result": "errEmail", message: "Lỗi truy vẫn dữ liệu: " + err });
                    }

                    if (result.length === 0) {
                        return reject({ "result": "errEmail", message: "Không tìm thấy tài khoản: " + err });
                    }

                    return resolve(result[0]) // Trả về dữ liệu từ db
                }
            );
        });
    },

    // Lấy thông tin 1 User bất kì
    getAnyUser: (email) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT ID, FullName, Email, Role, Status, Avatar FROM `users` WHERE Email = ?", [email], (err, result) => {
                if (err) {
                    return reject({ result: "errGetData", message: "Lỗi truy vấn dữ liệu" });
                }

                return resolve(result);
            })
        })
    },

    // Kiểm tra email đã tồn tại chưa trong dăng ký tài khoản
    checkMail: (email) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT `Email` FROM `users` WHERE Email = ?", [email], (err, result) => {
                if (err) {
                    return reject({ "result": false, message: "Lỗi truy vẫn dữ liệu: " + err });
                }

                if (result.length > 0) {
                    return reject({ "result": "errEmail", message: "Không tìm thấy tài khoản: " + err });
                }

                return resolve(true) // Trả về đúng mail không trùng
            })
        })
    },

    // Thực hiện đăng ký
    register: (fullname, email, password, avt = "/img/icon/user.png") => {
        return new Promise((resolve, reject) => {
            db.query("INSERT INTO `users`(`FullName`, `Email`, `PasswordHash`, `Role`, Avatar) VALUES (?, ?, ?, ?, ?)", [fullname, email, password, "user", avt], (err, result) => {
                if (err) {
                    return reject({ "result": "errInsert", message: "Lỗi truy vẫn dữ liệu: " + err });
                }

                return resolve(true) // Trả về đúng mail không trùng
            })
        })
    },

    // Đổi mật khẩu
    changePassword: (email, password) => {
        return new Promise((resolve, reject) => {
            db.query("UPDATE `users` SET `PasswordHash` = ? WHERE Email = ?", [password, email], (err, result) => {
                if (err) {
                    return reject({ result: false, message: "Lỗi update dữ liệu" })
                }

                if (result.affectedRows === 0) {
                    return resolve(false); // Email không tồn tại hoặc mật khẩu mới giống mật khẩu cũ
                }

                return resolve(true)
            })
        })
    }, 
};

module.exports = authModel;
