const nodemailer = require("nodemailer");

// Cấu hình transporter (SMTP)
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.MAIL_FROM,  // Thay bằng email có app password
        pass: process.env.APP_PASSWORD,     // Thay bằng mật khẩu ứng dụng
    },
});

// Hàm gửi email
const sendMail = async (to, subject, htmlContent, replyTo = process.env.MAIL_FROM) => {
    try {
        const mailOptions = {
            from: process.env.MAIL_FROM, // Địa chỉ gửi
            to: to, // Địa chỉ nhận
            subject: subject, // Tiêu đề email
            html: htmlContent, // Nội dung email (hỗ trợ HTML)
            replyTo: replyTo // Khi người nhận nhấn "Trả lời", nó sẽ gửi đến địa chỉ này
        };

        let info = await transporter.sendMail(mailOptions);
        console.log("Email đã gửi: " + info.response);
        return {result: true, message: "Đã gửi mail!"};
    } catch (error) {
        console.error("Lỗi gửi email: ", error);
        return {result: false, message: "Lỗi gửi mail!"};
    }
};

module.exports = sendMail;
