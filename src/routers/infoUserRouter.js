const express = require("express");
const router = express.Router();

const infoUserController = require("../controllers/infoUserController");
const upload = require("../config/multerConfig");

// Route lấy thống tin người dùng
router.get("/", infoUserController.renderViewUser);

// Cập nhật thống tin người dùng
router.put("/", upload.single("userAvatar"), infoUserController.updateInfoUser);

module.exports = router;