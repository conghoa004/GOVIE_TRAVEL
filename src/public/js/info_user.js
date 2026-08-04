// XỬ LÝ CHỌN ẢNH
const chooseAvatarBtn = document.getElementById('chooseAvatarBtn');
const userAvatarInput = document.getElementById('userAvatar');
const avatarPreviewContainer = document.getElementById('avatarPreviewContainer');
const avatarPreview = document.getElementById('avatarPreview');
const removeAvatar = document.getElementById('removeAvatar');

// Xử lý khi nhấn nút chọn ảnh
chooseAvatarBtn.addEventListener('click', () => {
    userAvatarInput.click();
});

// Xử lý khi chọn file ảnh
userAvatarInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            avatarPreview.src = event.target.result;
            avatarPreviewContainer.classList.add('has-image');
        };
        reader.readAsDataURL(file);
    }
});

// Xử lý kéo thả ảnh
avatarPreviewContainer.addEventListener('dragover', (e) => {
    e.preventDefault();
    avatarPreviewContainer.classList.add('dragover');
});

avatarPreviewContainer.addEventListener('dragleave', () => {
    avatarPreviewContainer.classList.remove('dragover');
});

avatarPreviewContainer.addEventListener('drop', (e) => {
    e.preventDefault();
    avatarPreviewContainer.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
            avatarPreview.src = event.target.result;
            avatarPreviewContainer.classList.add('has-image');
        };
        reader.readAsDataURL(file);
    }
});

// Xử lý xóa ảnh
removeAvatar.addEventListener('click', () => {
    avatarPreview.src = '/img/icon/user.png';
    avatarPreviewContainer.classList.add('has-image');
    userAvatarInput.value = '';
});

// Kiểm tra nếu đã có ảnh từ trước
if (!avatarPreview.src.endsWith('/img/icon/user.png')) {
    avatarPreviewContainer.classList.add('has-image');
}

// XỬ LÝ CẬP NHẬT THÔNG TIN NGƯỜI DÙNG
document.querySelector(".user-info").addEventListener("submit", (event) => {
    event.preventDefault();
})

function updateInfoUser(id, role) {
    // Làm mới tất cả thông báo lỗi
    document.querySelectorAll(".error-message").forEach((e) => {
        e.innerHTML = "";
    })

    // Lấy dữ liệu từ form
    const formData = new FormData(document.querySelector(".user-info"));
    const data = Object.fromEntries(formData.entries());

    // Lấy dữ liệu người dùng
    const fullName = data.FullName;

    // Kiểm tra dữ liệu có hợp lệ không
    if (!isValidFullName(fullName) || fullName.length == 0) {
        document.getElementById("fullname").innerHTML = "Họ tên có ít nhất 2 từ & không chứa số/ký tự đặc biệt";
        return;
    }

    // Gửi dữ liệu
    fetch(`/info-user?fullName=${encodeURIComponent(fullName)}`, {
        method: "PUT",
        body: formData
    })
        .then((res) => res.json())
        .then((data) => {
            if (data.result) {
                showNotification("success", "Cập nhật thông tin người dùng!", () => {
                    window.history.back()
                })
            } else {
                showNotification("error", "Cập nhật thông tin người dùng thất bại!", () => { })
            }
        });
}

// HÀM KIỂM TRÁ DỮ LIỆU NGƯỜI DỮNG
const isValidFullName = (fullName) => {
    // Loại bỏ khoảng trắng dư thừa ở đầu & cuối
    fullName = fullName.trim();

    if (fullName.length == 0) {
        return false;
    }

    // Biểu thức chính quy kiểm tra họ tên hợp lệ
    const nameRegex = /^[A-Za-zÀ-Ỹà-ỹ]+\s[A-Za-zÀ-Ỹà-ỹ\s]*$/;

    // Kiểm tra họ tên có ít nhất 2 từ & không chứa số/ký tự đặc biệt
    return nameRegex.test(fullName);
}
