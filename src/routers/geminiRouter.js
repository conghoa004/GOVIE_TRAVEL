const express = require("express")
const routers = express.Router()

const authMiddleware = require("../middleware/authMiddleware");

// Xử lý tuyến đường
const geminiController = require("../controllers/geminiController");

// Tuyến đường tạo nội dung bằng AI
routers.post("/generate-ai-content", geminiController.generateAiContent)

// Tuyến đường chatbot tư vấn bằng AI
routers.post("/chatbot", geminiController.chatBot)

module.exports = routers;