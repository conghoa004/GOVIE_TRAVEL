// IMPORT HÀM KIỂM TRA DỮ LIỆU
import { userValidate } from "/js/validation/userValidate.js";

// XỬ LÝ NÚT SAVE
document.querySelector(".edit-form").addEventListener("submit", (event) => {
    event.preventDefault();

    // Làm mới tất cả thông báo lỗi
    document.querySelectorAll(".error-message").forEach((e) => {
        e.innerHTML = "";
    })

    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());
    const id = document.querySelector(".edit-form").getAttribute("data-id");

    // Thêm id vào tập dữ liệu
    data["id"] = id;

    // Kiểm tra tên
    if (!userValidate.isValidFullName(data.fullName)) {
        document.querySelector("#fullname-error").innerHTML = "Họ tên phải gồm 2 từ và không chứ kí tự đặc biệt!";
        return;
    }

    // Kiểm tra Email
    if (!userValidate.isValidEmail(data.email)) {
        document.querySelector("#email-error").innerHTML = "Email không hợp lệ!";
        return;
    }

    // Gửi dữ liệu
    fetch("/admin/quan-ly/nguoi-dung", {
        method: "PUT",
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
                return;
            }

            if (success.result === true) {
                showNotification("success", "Cập nhật thông tin thành công!", ()=>{
                    window.location.href = "/admin/quan-ly/nguoi-dung";
                })
                return;
            }

            showNotification("error", "Cập nhật thông tin thất bại!", ()=>{
                window.location.href = "/admin/quan-ly/nguoi-dung";
            })
        })
        .catch(err => {
            console.log(err)
        })
})