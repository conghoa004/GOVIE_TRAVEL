const { GoogleGenerativeAI } = require("@google/generative-ai");

// Thay API_KEY bằng key của bạn
const API_KEY = process.env.API_GEMINI;
// Khởi tạo genAI
const genAI = new GoogleGenerativeAI(API_KEY);

const geminiConfig = {
    // Hàm gửi câu hỏi đến Gemini
    askGemini: async (prompt) => {
        try {
            // Models Gemini
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
            
            const result = await model.generateContent(prompt);
            return result.response.text();
        } catch (error) {
            console.error("Lỗi:", error);
            return "Có lỗi xảy ra!";
        }
    }
}

module.exports = geminiConfig