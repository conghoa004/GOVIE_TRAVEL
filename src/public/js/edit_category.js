// Script xử lý Chọn/Xóa ảnh & Form
const chooseImageBtn = document.getElementById('chooseImageBtn');
const categoryImageInput = document.getElementById('categoryImage');
const imagePreviewContainer = document.getElementById('imagePreviewContainer');
const imagePreview = document.getElementById('imagePreview');
const removeImageBtn = document.getElementById('removeImage');
const form = document.querySelector('.edit-category-form');
const saveBtn = document.querySelector('.btn.save');
const notification = document.querySelector(".placeholder-text");

// Khi nhấn nút "Chọn ảnh"
chooseImageBtn.addEventListener('click', () => {
    categoryImageInput.click();
});

// Xử lý chọn file
categoryImageInput.addEventListener('change', () => {
    const file = categoryImageInput.files[0];
    if (file) previewImage(file);
});

// Xử lý kéo-thả
imagePreviewContainer.addEventListener('dragover', (e) => {
    e.preventDefault();
    imagePreviewContainer.classList.add('dragover');
});
imagePreviewContainer.addEventListener('dragleave', () => {
    imagePreviewContainer.classList.remove('dragover');
});
imagePreviewContainer.addEventListener('drop', (e) => {
    e.preventDefault();
    imagePreviewContainer.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        categoryImageInput.files = e.dataTransfer.files;
        previewImage(file);
    }
});

// Khi nhấn "Xóa"
removeImageBtn.addEventListener('click', resetPreview);

// Hàm hiển thị ảnh
function previewImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        imagePreviewContainer.classList.add('has-image');
        imagePreviewContainer.style.display = 'flex';
        removeImageBtn.style.display = 'flex';
        notification.style.display = "none";
    };

    reader.readAsDataURL(file);
}

// Hàm reset preview
function resetPreview() {
    categoryImageInput.value = '';
    imagePreview.src = '#';
    imagePreviewContainer.classList.remove('has-image');
    imagePreviewContainer.style.display = 'flex';
    removeImageBtn.style.display = 'none';
    notification.style.display = "flex";
}

// Xử lý submit form với fetch
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Làm mới tất cả thông báo lỗi
    document.querySelectorAll(".error-message").forEach((e) => {
        e.innerHTML = "";
    });

    // Lấy dữ liệu từ form
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Kiểm tra dữ liệu người dùng
    document.querySelector(".left-column").style.gap = "20px";

    if (!isValidCategoryName(data.categoryName)) {
        document.querySelector("#categoryName-error").innerHTML = "Tên danh mục phải từ 3 ký tự trở lên!";
        document.querySelector(".left-column").style.gap = "0px";
        return;
    }

    if (!isValidDescription(data.description)) {
        document.querySelector("#description-error").innerHTML = "Mô tả phải từ 10 ký tự trở lên!";
        return;
    }

    // Lấy id
    const categoryId = form.getAttribute("data-id"); // Lấy ID từ action của form

    // Gửi dữ liệu với `FormData`
    fetch(`/admin/quan-ly/danh-muc/edit?id=${categoryId}`, {
        method: "POST",
        body: formData // Gửi trực tiếp FormData
    })
        .then(res => res.json())
        .then(success => {
            console.log("✅ Thành công:", success);
            if (success.result === true) {
                showNotification("success", "Cập nhật danh mục thành công!", () => {
                    window.location.href = "/admin/quan-ly/danh-muc";
                });
                return;
            }

            showNotification("error", "Chỉnh sửa danh mục thất bại!", () => {});
        })
        .catch(err => {
            console.error("❌ Lỗi:", err);
            showNotification("error", "Có lỗi xảy ra khi chỉnh sửa danh mục!", () => {});
        });
});

// ========== KIỂM TRA DỮ LIỆU TỪ NGƯỜI DÙNG =========
// Kiểm tra tên danh mục có hợp lệ không
const isValidCategoryName = (categoryName) => {
    return categoryName && categoryName.trim().length >= 3; // Không được rỗng && ít nhất 3 ký tự
};

// Kiểm tra mô tả có hợp lệ không
const isValidDescription = (description) => {
    return description && description.trim().length >= 10; // Không được rỗng && ít nhất 10 ký tự
};

// Kiểm tra file ảnh có hợp lệ không
const isValidImage = (file) => {
    if (!file || file.size === 0) return false; // Không có file
    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    return validTypes.includes(file.type) && file.size <= 5 * 1024 * 1024; // Kiểm tra loại file và kích thước tối đa 5MB
};

// Hàm tổng hợp kiểm tra dữ liệu (không bắt buộc file ảnh)
const isValidCategoryData = (categoryName, description, file) => {
    return (
        isValidCategoryName(categoryName) &&
        isValidDescription(description) &&
        (!file || file.size === 0 || isValidImage(file)) // Cho phép không thay đổi ảnh
    );
};