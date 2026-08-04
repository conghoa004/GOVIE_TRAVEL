// IMPORT HÀM KIỂM TRA DỮ LIỆU ĐẦU VÀO
import { userValidate } from "/js/validation/userValidate.js";

// XỬ LÝ GỬI FORM
const containerContact = document.querySelector(".contact-content"); // Lấy đúng vùng nội dung liên hệ
const containerThanks = document.querySelector(".container-thanks"); // Lấy thùng chứa cảm ơn

document.querySelector("#contact-form").addEventListener("submit", (event) => {
    event.preventDefault();

    // Làm mới tất cả thông báo lỗi
    document.querySelectorAll(".error-message").forEach((e) => {
        e.innerHTML = "";
    });

    // Lấy dữ liệu từ form
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    // Kiểm tra dữ liệu người dùng
    if (!userValidate.isValidFullName(data.name)) {
        document.querySelector("#name-error").innerHTML = "Họ tên phải gồm 2 từ và không chú kí tự đặc biệt!";
        return;
    }

    if (!userValidate.isValidEmail(data.email)) {
        document.querySelector("#email-error").innerHTML = "Email không hợp lệ!";
        return;
    }

    if (data.message.trim() === "" || data.message.length < 3) {
        document.querySelector("#message-error").innerHTML = "Nội dung phải từ 3 ký tự trở lên!";
        return;
    }

    // Gửi dữ liệu
    fetch("/lien-he", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    })
        .then((res) => res.json())
        .then((data) => {
            if (data.result) {
                // Ẩn form liên hệ và hiển thị thông điệp cảm ơn
                containerThanks.style.display = "block";
                containerContact.style.display = "none";
            } else {
                showNotification("error", "Gửi liên hệ không thành công!");
            }
        })
        .catch((err) => {
            console.log(err);
            showNotification("error", "Có lỗi xảy ra khi gửi liên hệ!");
        });
})
