const geminiConfig = require("../config/geminiConfig");
const postModel = require("../models/postModel");
const geminiModel = require("../models/geminiModel");

const geminiController = {
    // Gợi ý tạo bài viết bằng AI
    generateAiContent: async (req, res) => {
        const { content, currentContent } = req.body;

        // Lấy hoặc khởi tạo lịch sử từ session
        req.session.contentHistory = req.session.contentHistory || [];

        // Tạo context từ lịch sử yêu cầu
        const historyContext = req.session.contentHistory.length > 0
            ? `Lịch sử yêu cầu trước đó:\n${req.session.contentHistory.map(entry => `Yêu cầu: ${entry.request}\nKết quả: ${entry.response}`).join('\n')}\n\n`
            : '';

        const prompt = `Hãy tạo một bài viết giới thiệu địa điểm du lịch với giọng văn tự nhiên, sống động, tràn đầy cảm xúc, như một người địa phương say mê kể về quê hương mình, đồng thời tối ưu chuẩn SEO và đảm bảo giao diện đẹp mắt. Nội dung phải cuốn hút ngay từ câu đầu, giàu chi tiết, dễ hiểu, khơi dậy mãnh liệt mong muốn khám phá của người đọc. Tích hợp từ khóa liên quan một cách mượt mà, tự nhiên, không gượng ép, bao gồm từ khóa dài như "<strong>[Tên địa điểm] có gì đẹp</strong>", "<em>du lịch [Tên địa điểm] mùa nào</em>", "<strong>khám phá [Tên địa điểm]</strong>" để tăng khả năng xếp hạng trên công cụ tìm kiếm, nhưng vẫn giữ được tính mạch lạc và cuốn hút của câu chuyện. Chỉ dùng <h3> làm tiêu đề chính, không dùng tiêu đề phụ, không thêm dấu chấm "." trong tiêu đề để giữ giao diện gọn gàng. Không chèn thẻ <img> (để người dùng tự thêm ảnh sau). Sử dụng <strong> và <em> để nhấn mạnh từ khóa và chi tiết nổi bật, đảm bảo văn bản cân đối, dễ nhìn, tạo cảm giác hài hòa. Trong phần "Vị trí và cách đến [Tên địa điểm]", thêm iframe Google Maps căn giữa, hiển thị vị trí chính xác (dùng tọa độ hoặc tên địa điểm từ yêu cầu người dùng), đặt phần này ở cuối bài viết, sau "Tại sao nên ghé thăm [Tên địa điểm]". Chỉ trả về mã HTML thuần túy, không thêm giải thích hay văn bản thừa, để hiển thị trực tiếp trong TinyMCE.
    
        **Hướng dẫn xử lý nội dung:**
        - Nếu có **nội dung hiện tại (${currentContent})** được cung cấp và không rỗng, hãy phân tích yêu cầu từ người dùng để quyết định chỉnh sửa nội dung hiện tại.
        - Nếu **nội dung hiện tại (${currentContent})** không được cung cấp hoặc rỗng, hãy tạo bài viết mới hoàn toàn dựa trên **yêu cầu từ người dùng (${content})**, chọn địa điểm từ yêu cầu hoặc dùng địa điểm mẫu (Vĩnh Long) nếu không có địa điểm cụ thể, và viết từ đầu với sự sáng tạo tối đa.
        - Nếu có lịch sử yêu cầu trước đó (dưới đây), hãy tham khảo để đảm bảo nội dung mới nhất quán, bổ sung hoặc điều chỉnh dựa trên thông tin đã cung cấp trước đó, tránh lặp lại không cần thiết và tăng tính liên kết.
    
        Bố cục bài viết phải theo thứ tự sau, mỗi phần được viết sao cho lôi cuốn, giàu hình ảnh, và mang đậm dấu ấn địa phương:
        - Giới thiệu chung về [Tên địa điểm]: bắt đầu bằng một câu hỏi gợi mở hoặc lời mời gọi đầy cảm xúc (ví dụ: "Bạn đã sẵn sàng khám phá một thiên đường sông nước chưa?"), mô tả vị trí địa lý (tỉnh/thành phố, khu vực), lý do nổi tiếng (cảnh quan, văn hóa, con người), dùng ngôn ngữ gợi hình sống động.
        - Những điểm đến không thể bỏ lỡ ở [Tên địa điểm]: miêu tả chi tiết ít nhất 3-4 địa danh nổi bật, kể lại trải nghiệm cá nhân hoặc hình dung sinh động, tích hợp từ khóa tự nhiên.
        - Đặc sản [Tên địa điểm]: mô tả ít nhất 4-5 món ăn đặc trưng, dùng hình ảnh gợi vị giác, làm người đọc thèm thuồng.
        - Bỏ túi ngay những kinh nghiệm du lịch [Tên địa điểm]: cung cấp thông tin thực tế, hữu ích như thời điểm lý tưởng, mẹo khám phá, dịch vụ lưu trú/di chuyển, tích hợp từ khóa liền mạch.
        - Gợi ý lịch trình du lịch [Tên địa điểm]: đưa ra kế hoạch cụ thể cho 1-7 ngày tùy theo địa điểm, mô tả từng khung giờ hoặc hoạt động, thêm chi tiết sống động, thiết kế dưới dạng bảng <table></table> để dễ nhìn.
        - Tại sao nên ghé thăm [Tên địa điểm]: nhấn mạnh giá trị cảm xúc độc đáo, kết thúc bằng lời kêu gọi hành động mạnh mẽ.
        - Vị trí và cách đến [Tên địa điểm]: mô tả cụ thể, thêm iframe Google Maps.

        **Lưu ý: Đánh số chỉ mục cho các mục trong bài viết ví dụ: 1. Giới thiệu...**
    
        Hãy sáng tạo tối đa, thêm chi tiết thực tế (tên địa danh phụ, món ăn, hoạt động), đan xen cảm xúc cá nhân (ký ức, niềm tự hào) để bài viết chân thực, gần gũi như lời tâm sự. Tránh lặp từ, câu văn khô khan, dùng lối kể chuyện sinh động, gợi hình, gợi cảm giác, khiến người đọc muốn lên đường ngay.
    
        ${historyContext}
        Yêu cầu từ người dùng: ${content}.
        Nội dung hiện tại (nếu có): ${currentContent}.
        Dựa trên thông tin này, hãy viết bài với sự sáng tạo đỉnh cao, biến mỗi phần thành một câu chuyện nhỏ đầy cảm xúc, đảm bảo nội dung chạm đến trái tim người đọc và khiến họ háo hức khám phá.`;

        const result = await geminiConfig.askGemini(prompt);

        // Cập nhật lịch sử trong session
        req.session.contentHistory.push({ request: content, response: result });

        // Giới hạn lịch sử (ví dụ: 5 lượt gần nhất)
        if (req.session.contentHistory.length > 5) {
            req.session.contentHistory.shift();
        }

        res.json({ result: result });
    },

    // Xử lý chatbot tư vấn bằng AI
    chatBot: async (req, res) => {
        const { message } = req.body;

        // Kiểm tra người dùng đã đăng nhập hay chưa
        if (!req.session.user) {
            return res.status(403).json({ result: false, message: "Vui lòng đăng nhập!" });
        }

        // Lấy tất cả bài viết (chỉ lấy những thông tin cần thiết)
        const posts = await postModel.getAllPostsForGemini();

        // Lấy hoặc khởi tạo lịch sử trò chuyện từ session
        req.session.chatHistory = req.session.chatHistory || [];

        // Tạo context từ lịch sử trò chuyện, giới hạn tối đa 5 câu hỏi
        const historyContext = req.session.chatHistory.length > 0
            ? `Lịch sử trò chuyện:\n${req.session.chatHistory.map(entry => `Người dùng: ${entry.user}\nAI: ${entry.ai}`).join('\n')}\n\n`
            : '';

        // Cấu trúc prompt để AI trả lời ngắn gọn, chính xác và đúng trọng tâm
        const prompt = `
        Bạn là chuyên gia tư vấn du lịch thông minh, thân thiện như một người bạn đồng hành, trả lời ngắn gọn, chính xác, đúng trọng tâm, ưu tiên kiến thức mới nhất từ mạng hoặc xu hướng du lịch toàn cầu:
        1. Phân tích câu hỏi về địa điểm, loại hình, ngân sách, thời gian, kết hợp lịch sử trò chuyện để suy ra sở thích và nhu cầu tiềm ẩn của người dùng.
        2. Trả lời cô đọng, sáng tạo:
        - Đề xuất địa điểm với 1-2 đặc điểm nổi bật, phù hợp sở thích (dựa trên lịch sử hoặc xu hướng).
        - Gợi ý 1-2 hoạt động thú vị, thời gian lý tưởng, ưu tiên thông tin cập nhật (ví dụ: lễ hội, sự kiện mới).
        - Nếu địa điểm có trong dữ liệu, thêm link: "Xem chi tiết: <a href='/bai-viet?id=[ID bài viết]' target='_blank'>bài viết này</a>".
        3. Nếu địa điểm không có trong dữ liệu, dùng kiến thức bên ngoài để gợi ý thông minh, dựa trên xu hướng du lịch hiện tại, không hiện phân tích.
        4. Nếu câu hỏi không rõ hoặc không liên quan, suy ra ý định từ ngữ cảnh, trả lời thân thiện, gợi ý sáng tạo dựa trên mùa, xu hướng, hoặc sở thích trước đó. Nếu cần làm rõ, đặt 1 câu hỏi ngắn gọn, tự nhiên (ví dụ: "Bạn thích khám phá văn hóa hay thư giãn ở biển?").
        5. Không lan man, đảm bảo câu trả lời hấp dẫn, cá nhân hóa, và phản ánh xu hướng du lịch mới nhất.

        Dữ liệu bài viết (chỉ dùng để kiểm tra link):
        ${JSON.stringify(posts.map(post => ({ ID: post.ID, Title: post.Title, Location: post.Location, CategoryName: post.CategoryName })), null, 2)}

        Lịch sử trò chuyện (dùng để cá nhân hóa, lấy 5 lượt gần nhất):
        ${historyContext}

        Câu hỏi: "${message}"
        `;

        // Tư vấn bằng AI
        const result = await geminiConfig.askGemini(prompt);

        // Cập nhật lịch sử trò chuyện trong session
        req.session.chatHistory.push({ user: message, ai: result });

        // Giới hạn lịch sử (ví dụ: chỉ lưu 5 lượt gần nhất)
        if (req.session.chatHistory.length > 5) {
            req.session.chatHistory.shift(); // Xóa phần tử đầu tiên nếu vượt quá
        }

        res.json({ result: true, message: result });
    },
}

module.exports = geminiController
