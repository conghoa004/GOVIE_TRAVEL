
// IMPORT HÀM KIỂM TRA DỮ LIỆU ĐẦU VÀO
import { userValidate } from "/js/validation/userValidate.js";

// XỬ LÝ NÚT THÊM TÀI KHOẢN
document.querySelector(".add-user-form").addEventListener("submit", (event) => {
    event.preventDefault();

    // Làm mới tất cả thông báo lỗi
    document.querySelectorAll(".error-message").forEach((e) => {
        e.innerHTML = "";
    })

    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    console.log(data)

    // Kiểm tra dữ liệu
    if (!userValidate.isValidFullName(data.fullName)) {
        document.querySelector("#fullname-error").innerHTML = "Tên người dùng 2 từ trở lên và không có kí tự đặc biệt!";
        return;
    }

    if (!userValidate.isValidEmail(data.email)) {
        document.querySelector("#email-error").innerHTML = "Email không hợp lệ!";
        return;
    }

    if (!userValidate.isValidPassword(data.password)) {
        document.querySelector("#password-error").innerHTML = "Mật khẩu phải từ 6 kí tự trở lên và ít nhất 1 kí tự Hoa, thường, đặc biệt!";
        return;
    }

    // Gửi dữ liệu
    fetch("/admin/quan-ly/nguoi-dung", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ data })
    })
        .then(res => res.json())
        .then(success => {
            console.log(success)

            if (success.result == "errEmail") {
                document.querySelector("#email-error").innerHTML = "Email không hợp lệ!";
            }

            if (success.result === true) {
                showNotification("success", "Thêm tài khoản thành công!", ()=>{
                    window.location.href = "/admin/quan-ly/nguoi-dung";
                })
            }

        })
        .catch(err => {
            console.log(err)
        })
})