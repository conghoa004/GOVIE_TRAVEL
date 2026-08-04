
const userValidate = {
    // Hàm kiểm tra fullname
    isValidFullName: (fullName) => {
        // Loại bỏ khoảng trắng dư thừa ở đầu & cuối
        fullName = fullName.trim();

        if (fullName.length == 0) {
            return false;
        }

        // Biểu thức chính quy kiểm tra họ tên hợp lệ
        const nameRegex = /^[A-Za-zÀ-Ỹà-ỹ]+\s[A-Za-zÀ-Ỹà-ỹ\s]*$/;

        // Kiểm tra họ tên có ít nhất 2 từ & không chứa số/ký tự đặc biệt
        return nameRegex.test(fullName);
    },

    // Hàm kiểm tra email
    isValidEmail: (email) => {
        // Loại bỏ khoảng trắng đầu và cuối
        email = email.trim();

        if (email.length === 0) return false;

        // Regex với TLD chỉ từ 2 đến 6 ký tự
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;

        if (!emailRegex.test(email)) return false;

        const domainPart = email.split('@')[1];

        if (domainPart.includes("..")) return false;

        if (domainPart.startsWith('.') || domainPart.endsWith('.')) return false;

        return true;
    },

    // Hàm kiểm tra password
    isValidPassword: (password) => {
        // Loại bỏ khoảng trắng ở đầu và cuối (không loại bỏ khoảng trắng ở giữa)
        password = password.trim();

        // Nếu password rỗng hoặc độ dài nhỏ hơn 6 ký tự thì trả về false
        if (password.length < 6) {
            return false;
        }

        // Biểu thức chính quy kiểm tra:
        // (?=.*[a-z])    → ít nhất 1 chữ cái viết thường
        // (?=.*[A-Z])    → ít nhất 1 chữ cái viết hoa
        // (?=.*\d)       → ít nhất 1 chữ số
        // (?=.*[@#$%^&*!]) → ít nhất 1 ký tự đặc biệt phổ biến (@, #, $, %, ^, &, *, !)
        // [A-Za-z\d@#$%^&*!]{6,} → chỉ chứa chữ cái, số, và ký tự đặc biệt phổ biến, tối thiểu 6 ký tự
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&*!])[A-Za-z\d@#$%^&*!]{6,}$/;

        return passwordRegex.test(password);
    },

    // Hàm kiểm tra quyền
    isRole: (role)=>{
        if(role != "admin" && role != "user"){
            return false;
        }

        return true;
    },

    // Kiểm tra trạng thái
    isStatus: (status)=>{
        if(status != "active" && status != "blocked"){
            return false;
        }

        return true;
    },
}

module.exports = userValidate