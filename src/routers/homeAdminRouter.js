
const express = require("express");
const routers = express.Router();

// Xử lý của home Admin
const homeAdminController = require("../controllers/homeAdminController");

// Tuyến đường trang Home (Admin)
routers.get('/', homeAdminController.renderHomeAdmin)

module.exports = routers;