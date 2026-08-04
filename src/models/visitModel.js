const db = require("../config/dbConfig");

const visitModel = {
    // Kiểm tra tháng, năm có trong db chưa
    checkMonthYear: (day ,month, year) => {
        return new Promise((resolve, reject) => {
            db.query("SELECT 1 FROM visits WHERE Days = ? AND Months = ? AND Years = ?", [day, month, year], (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                
                if (result.length > 0) {
                    return resolve(true);
                } else {
                    return resolve(false);
                }
            })
        })
    },

    // Thêm 1 năm, tháng mới vào db
    addMonthYear: (day, month, year) => {
        return new Promise((resolve, reject) => {
            db.query("INSERT INTO visits (Days, Months, Years) VALUES (?, ?, ?)", [day, month, year], (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(true);
            })
        })
    },

    // Cập nhật số lượt truy cập theo tháng, năm
    updateVisit: (day, month, year) => {
        return new Promise((resolve, reject) => {
            db.query("UPDATE visits SET Counts = Counts + 1 WHERE Days = ? AND Months = ? AND Years = ?", [day, month, year], (err, result) => {
                if (err) {
                    return reject({ result: "errDB", message: "Lỗi truy vấn dữ liệu" });
                }
                return resolve(true);
            })
        })
    }
}

module.exports = visitModel