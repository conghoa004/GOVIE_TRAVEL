
// Script xử lý Chọn/Xóa ảnh & Form
const chooseImageBtn = document.getElementById('chooseImageBtn');
const categoryImageInput = document.getElementById('categoryImage');
const imagePreviewContainer = document.getElementById('imagePreviewContainer');
const imagePreview = document.getElementById('imagePreview');
const removeImageBtn = document.getElementById('removeImage');
const form = document.querySelector('.add-category-form');
const saveBtn = document.querySelector('.btn.save');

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
}

// Xử lý submit form với fetch
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Làm mới tất cả thông báo lỗi
    document.querySelectorAll(".error-message").forEach((e) => {
        e.innerHTML = "";
    })

    // Lấy dữ liệu
    const formData = new FormData(form);

    const data = Object.fromEntries(formData.entries());

    // Kiểm tra dữ liệu người dùng
    document.querySelector(".left-column").style.gap = "20px";

    if (!isValidCategoryName(data.categoryName)) {
        document.querySelector("#categoryName-error").innerHTML = "Tên danh mục phỉa từ 3 kí tự trở lên!";
        document.querySelector(".left-column").style.gap = "0px";
        return;
    }

    if (!isValidDescription(data.description)) {
        document.querySelector("#description-error").innerHTML = "Mô tả phải từ 10 kí tự trở lên!";
        return;
    }

    // Kiểm tra file đã chọn chưa
    const file = formData.get('categoryImage');
    if (!file || file.size === 0) {
        document.querySelector(".image-preview").style.border = "2px dashed red";
        return;
    } else {
        document.querySelector(".image-preview").style.border = "2px dashed #1976D2";
    }

    // Gửi dữ liệu với `FormData`, KHÔNG dùng JSON.stringify
    fetch("/admin/quan-ly/danh-muc/add", {
        method: "POST",
        body: formData // Gửi trực tiếp FormData (KHÔNG cần headers)
    })
        .then(res => res.json())
        .then(success => {
            console.log("✅ Thành công:", success);
            if(success.result === true){
                showNotification("success", "Thêm danh mục thành công!", ()=>{
                    window.location.href = "/admin/quan-ly/danh-muc";
                })

                return;
            }

            showNotification("error", "Thêm danh mục thất bại!", ()=>{
            })
        })
        .catch(err => {
            console.error("❌ Lỗi:", err);
        });
});


// ==========KIỂM TRA DỮ LIỆU TỪ NGƯỜI DÙNG=========
// Kiểm tra tên danh mục có hợp lệ không
const isValidCategoryName = (categoryName) => {
    return categoryName && categoryName.trim().length >= 3; // Không được rỗng && ít nhất 3 kí tự
};

// Kiểm tra mô tả có hợp lệ không
const isValidDescription = (description) => {
    return description && description.trim().length >= 10; // Không được rỗng ít nhất 10 kí tự
};

// Hàm tổng hợp kiểm tra dữ liệu
const isValidCategoryData = (categoryName, description, file) => {
    return (
        isValidCategoryName(categoryName) &&
        isValidDescription(description) &&
        isValidImage(file)
    );
};
