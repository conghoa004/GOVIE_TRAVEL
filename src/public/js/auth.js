
// Xử lý mở/đóng modal
const loginModal = document.getElementById("loginModal");
const openModalBtn = document.getElementById("openLoginModal");
const closeModalBtn = document.querySelector(".close");

// Khi nhấn nút Đăng nhập, mở modal và hiển thị form đăng nhập
if (openModalBtn) { // Kiểm tra có DOM thì mới add sự kiện
    openModalBtn.addEventListener("click", (e) => {
        e.preventDefault();
        loginModal.classList.add("show");

        // Chuyển đổi giữa các form
        switchForm("login-form")
    });
}

// Khi nhấn biểu tượng đóng, ẩn modal
if (closeModalBtn) {
    closeModalBtn.addEventListener("click", () => {
        loginModal.classList.remove("show");
    });
}

// Khi nhấn ngoài nội dung modal, ẩn modal
// window.addEventListener("click", (e) => {
//     if (e.target === loginModal) {
//         loginModal.classList.remove("show");
//     }
// });

// Hàm xóa dữ liệu đã nhập khi chuyển form
function clearInput() {
    document.querySelectorAll("input").forEach((e) => {
        e.value = ""
    })

    // Xóa lỗi
    clearErr();
}

// Hàm chuyển FROM
function switchForm(formIdToShow) {
    // Danh sách các form ID có trong modal
    const formIds = [
        "login-form",
        "register-form",
        "forgot-form",
        "verify-form",
        "change-password-form"
    ];

    // Lặp qua từng form và cập nhật thuộc tính hiển thị
    formIds.forEach(formId => {
        document.getElementById(formId).style.display = (formId === formIdToShow) ? "block" : "none";
    });

    // Xóa input
    clearInput();

    // Xóa lỗi
    clearErr()
}

// Chuyển đổi giữa các form khi nhấn vào các liên kết
document.getElementById("forgot-link").addEventListener("click", (e) => {
    e.preventDefault();

    // Chuyển đổi giữa các form
    switchForm("forgot-form")
});

document.getElementById("register-link").addEventListener("click", (e) => {
    e.preventDefault();

    // Chuyển đổi giữa các form
    switchForm("register-form")
});

document.getElementById("back-to-login-from-register").addEventListener("click", (e) => {
    e.preventDefault();

    // Chuyển đổi giữa các form
    switchForm("login-form")

});

document.getElementById("back-to-login-from-forgot").addEventListener("click", (e) => {
    e.preventDefault();

    // Chuyển đổi giữa các form
    switchForm("login-form")
});

document.getElementById("back-to-login-from-change").addEventListener("click", (e) => {
    e.preventDefault();

    // Chuyển đổi giữa các form
    switchForm("login-form")
});

// Hiện form nhập mã xác nhận
let intervalId = null; // Biến toàn cục để lưu interval
let flagShow = null;

function showVerify(form) {
    if (form == "register") {
        flagShow = "register";
    } else if (form == "forgot") {
        flagShow = "forgot";
    }

    let count = 60;
    let resendCode = document.querySelector("#resend-code");
    let countDown = document.querySelector("#resend-countdown");

    // Hiện chữ 'giây'
    document.querySelector(".second").style.display = "inline"; // Ẩn 'giây'

    // Gán thời gian bắt đầu
    countDown.innerHTML = count;

    // Đảm bảo không có bộ đếm cũ chạy song song
    if (intervalId) {
        clearInterval(intervalId);
    }

    // Ẩn resendCode, hiển thị countdown
    resendCode.style.display = "none";
    countDown.style.display = "inline";

    // Chuyển sang form nhập mã xác nhận
    switchForm("verify-form")

    intervalId = setInterval(() => {
        if (count <= 0) {
            clearInterval(intervalId);
            intervalId = null; // Xóa interval khi kết thúc

            // Hiển thị lại nút gửi mã
            resendCode.style.display = "inline";
            countDown.style.display = "none"; // Ẩn bộ đếm
            document.querySelector(".second").style.display = "none"; // Ẩn 'giây'
        } else {
            countDown.innerHTML = `${count}`;
            count--;
        }
    }, 1000);
}

// Làm mới thông báo lỗi
function clearErr() {
    document.querySelectorAll(".error-message").forEach((e) => {
        e.innerHTML = ""
    })
}

// NẠP CÁC HÀM KIỂM TRA DỮ LIỆU ĐẦU VÀO
import { userValidate } from "/js/validation/userValidate.js";

// XỬ LÝ ĐĂNG NHẬP
document.querySelector("#login-form").addEventListener("submit", (event) => {
    event.preventDefault();

    // Xóa thông báo lỗi
    clearErr()

    let formData = new FormData(event.target);
    let data = Object.fromEntries(formData.entries());

    // Gửi thông tin đăng nhập đến server
    fetch("/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(res => res.json())
        .then(success => {
            if (success.result === "user") {
                // Đóng form
                loginModal.classList.remove("show");
                // Hiển thị thông báo
                showNotification("success", "Đăng nhập thành công", () => {
                    window.location.reload();
                })
            }

            if (success.result === "admin") {
                // Đóng form
                loginModal.classList.remove("show");
                // Hiển thị thông báo
                showNotification("success", "Đăng nhập thành công", () => {
                    window.location.href = "/admin?month=" + (new Date().getMonth() + 1) + "&year="+new Date().getFullYear();
                })
            }

            if (success.result === false) {
                // Thông báo lỗi
                let email = document.querySelector("#email-error")
                let password = document.querySelector("#password-error")

                email.innerHTML = "Email hoặc mật khẩu không hợp lệ!"
                password.innerHTML = "Email hoặc mật khẩu không hợp lệ!"
            }

            if(success.result == "accBlock"){
                // showNotification("error", "Tài khoản đã bị khóa!", () => {
                // })
                window.location.href = "/blocked";
            }
        })
        .catch(err => {
            console.log(err)
            email.innerHTML = "Email hoặc mật khẩu không hợp lệ!"
            password.innerHTML = "Email hoặc mật khẩu không hợp lệ!"
        })
});

// XỬ LÝ ĐĂNG KÝ
document.querySelector("#register-form").addEventListener("submit", (event) => {
    event.preventDefault();

    // Xóa thông báo lỗi
    clearErr()

    let formData = new FormData(event.target);
    let data = Object.fromEntries(formData.entries());

    let fullnameError = document.querySelector("#fullname-error")
    let emailSignError = document.querySelector("#email-sign-error")
    let passwordSignError = document.querySelector("#password-sign-error")

    if (!userValidate.isValidFullName(data["register-name"])) {
        fullnameError.innerHTML = "Họ tên 2 từ trở lên, không chứa ký tự đặc biệt"
        return;
    }

    if (!userValidate.isValidEmail(data["register-email"])) {
        emailSignError.innerHTML = "Email không hợp lệ";
        return;
    }

    if (!userValidate.isValidPassword(data["register-password"])) {
        passwordSignError.innerHTML = "Mật khẩu phải từ 6 kí tự trở lên và ít nhất 1 kí tự Hoa, thường, đặc biệt.";
        return;
    }

    // Gửi thông tin đăng nhập đến server
    fetch("/auth/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(res => res.json())
        .then(success => {
            if (success.result == "errEmail") {
                emailSignError.innerHTML = "Email không hợp lệ!";
                return;
            }

            if (success.result === true) {
                // Hiện nơi nhập mã xác nhận
                showVerify("register");
            }
        })
        .catch(err => {
            console.log(err)
        })
})


// XỬ LÝ FORM NHẬP MÃ XÁC NHẬN
document.querySelector("#verify-form").addEventListener("submit", (event) => {
    event.preventDefault();

    // Xóa thông báo lỗi
    clearErr()

    let formData = new FormData(event.target);
    let data = Object.fromEntries(formData.entries());
    let verificationError = document.querySelector("#verification-error");

    // Kiểm tra dữ liệu
    if (data["verification-code"].length === 0 || !/^\d+$/.test(data["verification-code"])) {
        verificationError.innerHTML = "Mã không hợp lệ!";
        return;
    }

    // Gửi thông tin đăng nhập đến server
    fetch("/auth/verify", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ data: data, key: flagShow })
    })
        .then(res => res.json())
        .then(success => {
            if (success.result == "verifyCodeErr") {
                verificationError.innerHTML = "Mã không hợp lệ!";
            }

            if (success.result == "errInsert") {
                showNotification("error", "Lỗi khi tạo tài khoản!", () => {
                    console.log("Lỗi!")
                })
            }

            if (success.result == "errData") {
                showNotification("error", "Yêu cầu không hợp lệ!", () => {
                    console.log("Lỗi!")
                })
            }

            if (success.result == "errSystem") {
                showNotification("error", "Lỗi hệ thống!", () => {
                    console.log("Lỗi!")
                })
            }

            if (success.result === true && flagShow == "register") {
                showNotification("success", "Đăng ký thành công!", () => {
                    // Chuyển sang form đăng nhập
                    switchForm("login-form")
                })
            } else if (success.result === true && flagShow == "forgot") {
                // Chuyển sang form nhập mật khẩu
                switchForm("change-password-form")
            }
        })
        .catch(err => {
            console.log(err)
        })
})

// XỬ LÝ GỬI LẠI MÃ CHO PHẦN ĐĂNG KÝ
document.querySelector("#resend-code").addEventListener("click", () => {
    // Tuyến đường xử lý
    let url = "/auth/verify?resend=" + flagShow;

    // Gửi thông tin đăng nhập đến server
    fetch(url, {
        method: "GET",
    })
        .then(res => res.json())
        .then(success => {

            if (success.result === true) {
                showVerify(flagShow);
            } else {
                showNotification("error", "Lỗi hệ thống! Thử lại sau", () => {
                    window.location.reload();
                })
            }
        })
        .catch(err => {
            console.log(err)
        })
})

// XỬ LÝ QUÊN MẬT KHẨU
document.querySelector("#forgot-form").addEventListener("submit", (event) => {
    event.preventDefault();

    // Xóa lỗi
    clearErr()

    const formData = new FormData(event.target)
    const data = Object.fromEntries(formData.entries())
    const emailForgotPasswordError = document.querySelector("#email-forgot-password-error");

    // Kiểm tra email có hợp lệ không
    if (!userValidate.isValidEmail(data["forgot-email"])) {
        emailForgotPasswordError.innerHTML = "Email không hợp lệ!";
        return;
    }

    // Gửi thông tin đăng nhập đến server
    fetch("/auth/forgot-password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(res => res.json())
        .then(success => {

            if (success.result == "errEmail") {
                emailForgotPasswordError.innerHTML = "Email không hợp lệ!";
                return;
            }

            if (success.result == "errSendMail") {
                showNotification("error", "Lỗi hệ thống! Thử lại sau", () => {
                    window.location.reload();
                })
                return;
            }

            if (success.result === true) {
                // Hiện nơi nhập mã xác nhận
                showVerify("forgot");
            }
        })
        .catch(err => {
            console.log(err)
        })
})

// XỬ LÝ ĐỔI MẬT KHẨU
document.querySelector("#change-password-form").addEventListener("submit", (event) => {
    event.preventDefault();

    // Xóa lỗi
    clearErr()

    const formData = new FormData(event.target)
    const data = Object.fromEntries(formData.entries())
    const newPasswordError = document.querySelector("#new-password-error");
    const confirmNewPasswordError = document.querySelector("#confirm-new-password-error");

    // Kiểm tra email có hợp lệ không
    if (!userValidate.isValidPassword(data["new-password"])) {
        newPasswordError.innerHTML = "Mật khẩu phải từ 6 kí tự trở lên và ít nhất 1 kí tự Hoa, thường, đặc biệt.";
        return;
    }

    if (data["new-password"] != data["confirm-new-password"]) {
        confirmNewPasswordError.innerHTML = "Mật khẩu xác nhận không khớp!";
        return;
    }

    // Gửi thông tin đăng nhập đến server
    fetch("/auth/change-password", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    })
        .then(res => res.json())
        .then(success => {
            if (success.result === true) {
                showNotification("success", "Đổi mật khẩu thành công!", () => {
                    switchForm("login-form");
                })
            } else {
                showNotification("error", "Lỗi hệ thống!", () => {
                    window.location.reload();
                })
            }
        })
        .catch(err => {
            console.log(err)
        })
})