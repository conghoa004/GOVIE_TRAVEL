const visitModel = require("../models/visitModel");

const visitMiddleware = {
    updateVisit: async (req, res, next) => {
        try {
            const day = new Date().getDate();
            const month = new Date().getMonth() + 1;
            const year = new Date().getFullYear();

            // Kiểm tra thông tin trong session
            if (typeof req.session.lastVisit == "undefined" || Date.now() - req.session.lastVisit > 1800000) { // 30 phút
                // Kiểm tra tháng, năm có trong db chưa
                const checkMonthYear = await visitModel.checkMonthYear(day, month, year);
                if (!checkMonthYear) {
                    await visitModel.addMonthYear(day, month, year);
                } else {
                    await visitModel.updateVisit(day, month, year);
                }
            }

            req.session.lastVisit = Date.now(); // Cập nhật thời gian cuối truy cập

            next();
        } catch (error) {
            console.log(error);
            return res.json({ result: "error" });
        }
    }
};

module.exports = visitMiddleware;