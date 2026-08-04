const managerModel = require('../models/managerModel');
const userValidate = require('../validation/userValidate');
const infoUserModel = require('../models/infoUserModel');

const infoUserController = {
    // Hiển thị trang thống tin người dùng
    renderViewUser: async (req, res) => {
        if (req.session.user) {
            const user = await managerModel.getAnyUser(req.session.user.ID)
            res.render('user/info_user', {
                user: user
            })
        } else {
            res.redirect('/')
        }
    },

    // Cập nhật thống tin người dùng trên db
    updateInfoUser: async (req, res) => {
        try {
            // Lấy họ tên
            const fullName = req.query.fullName;

            // Lấy ảnh avt
            let avt = null;

            if (req.file) {
                avt = `/uploads/${req.file.filename}`;
            }

            // Kiểm tra dữ liệu người dùng
            if (!userValidate.isValidFullName(fullName)) {
                return res.status(400).json({ result: false, message: "Lỗi dữ liệu đầu vào" });
            }

            // Cập nhật thống tin người dùng
            if (req.session.user && avt != null) {
                const result = await infoUserModel.updateInfoUser(req.session.user.ID, fullName, avt);
                if (result) {
                    req.session.user.FullName = fullName;
                    req.session.user.Avatar = avt;
                    return res.status(200).json({ result: true, message: "Cập nhật thống tin người dùng!" });
                }
            }else if (req.session.user && avt == null) {
                const result = await infoUserModel.updateInfoUser(req.session.user.ID, fullName, req.session.user.Avatar);
                if (result) {
                    req.session.user.FullName = fullName;
                    return res.status(200).json({ result: true, message: "Cập nhật thống tin người dùng!" });
                }
            }
        } catch (error) {
            console.error(error);
            return res.status(500).json({ result: false, message: "Lỗi hệ thống!" });
        }
    }
}

module.exports = infoUserController