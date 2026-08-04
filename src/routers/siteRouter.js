const express = require("express");
const routers = express.Router();
// Xử lý tuyến đường
const siteController = require("../controllers/siteController");

// Tuyến đường trang chủ (User)
routers.get('/', siteController.renderHomeUser)

// Tuyến đường trang about
routers.get('/gioi-thieu', siteController.renderAbout)

// Tuyến đường trang Contact
routers.get('/lien-he', siteController.renderContect)
routers.post('/lien-he', siteController.postContact)

// Tuyến đường trang Policy
routers.get('/dieu-khoan-bao-mat', siteController.renderPolicy)

// Tuyến đường trang Guide
routers.get('/cam-nang-du-lich', siteController.renderGuide)

// Tuyến đường khóa tài khoản
routers.get("/blocked", siteController.renderBlocked)

module.exports = routers;