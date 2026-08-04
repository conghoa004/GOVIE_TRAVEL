// Thư viện quả lý biến môi trường
require("dotenv").config();

// Nạp thư viện
const session = require("express-session");
const { createClient } = require("redis");
const { RedisStore } = require("connect-redis");

// Tạo Redis client với Redis Cloud
const redisClient = createClient({
    url: process.env.URL_REDIS
});

// Kết nối Redis và xử lý lỗi
redisClient.connect().catch(err => console.error('Lỗi kết nối Redis:', err));
redisClient
    .on('error', err => console.log('Lỗi Redis Client:', err))
    .on('connect', () => console.log('Đã kết nối Redis thành công!'));

// Cấu hình session
const sessionMiddleware = session({
    store: new RedisStore({ client: redisClient }), // Khởi tạo RedisStore
    secret: process.env.SESSION_KEY,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Đặt true nếu dùng HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 1 ngày
    },
});

// Hàm lấy hết tất cả session đang được lưu trong Redis Cloud 
async function getAllSessions() {
    try {
        const keys = await redisClient.keys('sess:*'); // Lấy tất cả key session
        const sessions = await Promise.all(keys.map(async (key) => {
            const sessionData = await redisClient.get(key);
            return { key, sessionData: JSON.parse(sessionData) };
        }));

        // Duyệt qua tất cả các Session
        console.log("Danh sách Session: ", sessions);
    } catch (error) {
        console.error('Lỗi lấy session từ Redis:', error);
    }
}

// Hàm xóa một session theo Id
async function delSession(userID) {
    try {
        const keys = await redisClient.keys('sess:*'); // Lấy tất cả key session
        const sessions = await Promise.all(keys.map(async (key) => {
            const sessionData = await redisClient.get(key);
            return { key, sessionData: JSON.parse(sessionData) };
        }));

        // Duyệt qua tất cả các Session
        sessions.forEach((e) => {
            if (e.sessionData.user && e.sessionData.user.ID == userID) {
                // Xóa phiên làm việc của id đó
                redisClient.del(e.key)
                    .then(() => console.log("Đã xóa session"))
                    .catch(err => console.error("Lỗi xóa session:", err));
            }
        });
    } catch (error) {
        console.error('Lỗi lấy session từ Redis:', error);
    }
}

// Hàm chỉnh sửa một session theo Id
async function editSession(userID, arr) {
    try {
        const keys = await redisClient.keys('sess:*'); // Lấy tất cả key session
        const sessions = await Promise.all(keys.map(async (key) => {
            const sessionData = await redisClient.get(key);
            return { key, sessionData: JSON.parse(sessionData) };
        }));

        // Duyệt qua tất cả các Session
        sessions.forEach((e) => {
            if (e.sessionData.user && e.sessionData.user.ID == userID) {
                // Chỉnh sửa dữ liệu session
                e.sessionData.user = arr; // Cập nhật thông tin trong session

                // Lưu session đã chỉnh sửa trở lại Redis
                redisClient.set(e.key, JSON.stringify(e.sessionData));
                console.log("Đã cập nhật session");
            }
        })
    } catch (error) {
        console.error('Lỗi lấy session từ Redis:', error);
    }
}

module.exports = { sessionMiddleware, getAllSessions, delSession, editSession };