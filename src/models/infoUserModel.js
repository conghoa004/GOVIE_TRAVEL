const db = require("../config/dbConfig");

const infoUserModel = {
    // Cập nhật thông tin người dùng
    updateInfoUser: (id, fullName, avt) => {
        return new Promise((resolve, reject) => {
            const sql = "UPDATE users SET fullName = ?, Avatar = ? WHERE id = ?";
            db.query(sql, [fullName, avt, id], (err, result) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(true);
                }
            });
        });
    },
}

module.exports = infoUserModel