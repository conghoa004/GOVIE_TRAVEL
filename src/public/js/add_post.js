// Cấu hình TinyMCE
tinymce.init({
    selector: '#content',
    height: 740,
    min_height: 620,
    resize: true,
    menubar: false,
    toolbar_sticky: false,
    toolbar_mode: 'wrap',
    plugins: [
        'anchor', 'autolink', 'charmap', 'emoticons', 'image', 'link', 'lists', 'media', 'searchreplace', 'table', 'visualblocks', 'wordcount', 'code'
    ],
    toolbar: [
        'undo redo | blocks | bold italic underline | alignleft aligncenter alignright | bullist numlist',
        'link image media table iframeButton | blockquote | removeformat | code'
    ],
    content_style: 'body { max-width: 860px; margin: 0 auto; padding: 32px 42px; color: #1b2559; font-family: Plus Jakarta Sans, Poppins, sans-serif; font-size: 16px; line-height: 1.75; } p { margin: 0 0 18px; } h2 { margin: 30px 0 12px; } h3 { margin: 24px 0 10px; } img { max-width: 100%; height: auto; }',
    automatic_uploads: true,
    file_picker_types: 'image',
    images_upload_url: '/admin/quan-ly/bai-viet/upload?type=post',
    extended_valid_elements: 'iframe[src|width|height|frameborder|allowfullscreen|style|class|id]',
    setup: function (editor) {
        editor.ui.registry.addButton('iframeButton', {
            text: 'Insert iFrame',
            onAction: function () {
                editor.windowManager.open({
                    title: 'Chèn iFrame',
                    body: {
                        type: 'panel',
                        items: [
                            {
                                type: 'htmlpanel',
                                html: '<p>Dán mã iframe Google Maps</p>'
                            },
                            {
                                type: 'textarea',
                                name: 'iframeCode',
                                placeholder: 'Ví dụ: <iframe src="https://www.google.com/maps/embed..."></iframe>'
                            }
                        ]
                    },
                    buttons: [
                        { type: 'cancel', text: 'Hủy' },
                        { type: 'submit', text: 'Chèn', primary: true }
                    ],
                    onSubmit: function (api) {
                        var iframeCode = api.getData().iframeCode;
                        if (iframeCode && iframeCode.trim().startsWith('<iframe') && iframeCode.trim().endsWith('</iframe>')) {
                            editor.insertContent(iframeCode);
                            api.close();
                        } else {
                            editor.windowManager.alert('Mã iframe không hợp lệ!');
                        }
                    }
                });
            }
        });
    }
});

// JavaScript để xử lý preview ảnh
const chooseImageBtn = document.getElementById('chooseImageBtn');
const thumbnailInput = document.getElementById('thumbnail');
const imagePreviewContainer = document.getElementById('imagePreviewContainer');
const imagePreview = document.getElementById('imagePreview');
const removeImageBtn = document.getElementById('removeImage');

chooseImageBtn.addEventListener('click', () => thumbnailInput.click());

thumbnailInput.addEventListener('change', () => {
    const file = thumbnailInput.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            imagePreviewContainer.classList.add('has-image');
            removeImageBtn.style.display = 'flex';
        };
        reader.readAsDataURL(file);
    }
});

removeImageBtn.addEventListener('click', () => {
    thumbnailInput.value = '';
    imagePreview.src = '';
    imagePreviewContainer.classList.remove('has-image');
    removeImageBtn.style.display = 'none';
});

// Xử lý kéo thả ảnh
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
        thumbnailInput.files = e.dataTransfer.files;
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            imagePreviewContainer.classList.add('has-image');
            removeImageBtn.style.display = 'flex';
        };
        reader.readAsDataURL(file);
    }
});

// XỬ LÝ CHỌN ĐỊA ĐIỂM
// Danh sách tinh
const provinces = [
    "An Giang", "Bà Rịa - Vũng Tàu", "Bắc Giang", "Bắc Kạn", "Bạc Liêu", "Bắc Ninh",
    "Bến Tre", "Bình Định", "Bình Dương", "Bình Phước", "Bình Thuận", "Cà Mau",
    "Cần Thơ", "Cao Bằng", "Đà Nẵng", "Đắk Lắk", "Đắk Nông", "Điện Biên",
    "Đồng Nai", "Đồng Tháp", "Gia Lai", "Hà Giang", "Hà Nam", "Hà Nội", "Hà Tĩnh",
    "Hải Dương", "Hải Phòng", "Hậu Giang", "Hòa Bình", "Hưng Yên", "Khánh Hòa",
    "Kiên Giang", "Kon Tum", "Lai Châu", "Lâm Đồng", "Lạng Sơn", "Lào Cai",
    "Long An", "Nam Định", "Nghệ An", "Ninh Bình", "Ninh Thuận", "Phú Thọ",
    "Phú Yên", "Quảng Bình", "Quảng Nam", "Quảng Ngãi", "Quảng Ninh", "Quảng Trị",
    "Sóc Trăng", "Sơn La", "Tây Ninh", "Thái Bình", "Thái Nguyên", "Thanh Hóa",
    "Thừa Thiên Huế", "Tiền Giang", "TP Hồ Chí Minh", "Trà Vinh", "Tuyên Quang",
    "Vĩnh Long", "Vĩnh Phúc", "Yên Bái"
];

// Hiển thị danh sách vào thẻ select
const provinceSelect = document.getElementById("province");
provinces.forEach(province => {
    const option = document.createElement("option");
    option.value = province;
    option.textContent = province;
    provinceSelect.appendChild(option);
});

// XỬ LÝ GỬI FORM
document.querySelector(".add-post-form").addEventListener("submit", (event) => {
    event.preventDefault();

    // Khung prieview hình ảnh
    const preview = document.querySelector(".image-preview");

    // Làm mới tất cả thông báo lỗi
    document.querySelectorAll(".error-message").forEach((e) => {
        preview.style.border = "2px dashed #1976D2";
        e.innerHTML = "";
    });

    // Lấy dữ liệu từ form
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    // Hàm hiển thị thông báo lỗi
    const showError = (fieldId, message) => {
        const errorElement = document.getElementById(`${fieldId}-error`);
        if (errorElement) {
            errorElement.innerHTML = message;
        }
    };

    // Kiểm tra dữ liệu đầu vào
    let isValid = true;

    // Tiêu đề
    if (!data.title || data.title.trim() === "") {
        showError("title", "Tiêu đề không được để trống.");
        isValid = false;
    } else if (data.title.length > 100) {
        showError("title", "Tiêu đề không được dài quá 100 ký tự.");
        isValid = false;
    }else if (data.title.length < 3) {
        showError("title", "Tiêu đề phải dài hơn 3 ký tự.");
        isValid = false;
    }

    // Mô tả
    if (!data.description || data.description.trim() === "") {
        showError("description", "Mô tả không được để trống.");
        isValid = false;
    } else if (data.description.length > 500) {
        showError("description", "Mô tả không được dài quá 500 ký tự.");
        isValid = false;
    }else if (data.description.length < 20) {
        showError("description", "Mô tả phải dài hơn 20 ký tự.");
        isValid = false;
    }

    // Trạng thái
    if (!data.status || (data.status !== "public" && data.status !== "private")) {
        showError("status", "Vui lòng chọn trạng thái hợp lệ.");
        isValid = false;
    }

    // Danh mục
    if (!data.category || data.category === "") {
        showError("category", "Vui lòng chọn danh mục.");
        isValid = false;
    }

    // Ảnh bìa (kiểm tra file)
    const thumbnail = formData.get("thumbnail");

    if (!thumbnail || thumbnail.size === 0) {
        preview.style.border = "2px dashed red";
        isValid = false;
    } else if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(thumbnail.type)) {
        preview.style.border = "2px dashed red";
        isValid = false;
    } else if (thumbnail.size > 20 * 1024 * 1024) { // Giới hạn 20MB
        preview.style.border = "2px dashed red";
        isValid = false;
    }

    // Tỉnh/Thành phố
    if (!data.province || data.province === "") {
        showError("province", "Vui lòng chọn tỉnh/thành phố.");
        isValid = false;
    }

    // Nội dung (TinyMCE)
    const content = tinymce.get("content").getContent();
    formData.set("content", content); // Thêm nội dung từ TinyMCE vào FormData
    if (!content || content.trim() === "") {
        showError("content", "Nội dung không được để trống.");
        isValid = false;
    }else if (content.length < 20) {
        showError("content", "Nội dung phải dài hơn 20 ký tự.");
        isValid = false;
    }

    // Nếu dữ liệu hợp lệ, gửi yêu cầu
    if (isValid) {
        fetch("/admin/quan-ly/bai-viet/add", {
            method: "POST",
            body: formData // Gửi trực tiếp FormData
        })
            .then(res => res.json())
            .then(success => {
                console.log("✅ Thành công:", success);
                if (success.result === true) {
                    showNotification("success", "Thêm bài viết thành công!", () => {
                        window.location.href = "/admin/quan-ly/bai-viet";
                    });
                } else {
                    showNotification("error", "Thêm bài viết thất bại!");
                }
            })
            .catch(err => {
                console.error("❌ Lỗi:", err);
                showNotification("error", "Có lỗi xảy ra khi gửi dữ liệu!");
            });
    }
});

// XỬ LÝ TẠO BÀI VIẾT BẰNG AI
const btnGenerateAIContent = document.querySelector("#generateAIContent");

let isSend = false;

btnGenerateAIContent.addEventListener("click", async () => {
    // Lấy nội dung người dùng nhập
    const contentInput = document.querySelector("#aiPrompt");
    const content = contentInput.value.trim();
    const currentContent = tinymce.get("content").getContent();

    // Kiểm tra dữ liệu hợp lệ
    if (!content || content == "") {
        return;
    }

    // Kiểm tra xem đang tạo nội dung bằng AI chua
    if(isSend){
        return;
    }

    // Làm mới nội dung bằng AI
    contentInput.value = "";
    contentInput.placeholder = "Đang tạo nội dung bằng AI...";
    contentInput.disabled = true;

    // Gửi yêu cầu đến server
    await fetch("/gemini/generate-ai-content", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ content: content, currentContent: currentContent }) // Gửi trực tiếp JSON
    })
        .then(res => res.json())
        .then(success => {
            // Gán nội dung từ Gemini vào TinyMCE
            tinymce.get("content").setContent(cleanHtml(success.result));
        })
        .catch(err => {
            console.error("❌ Lỗi:", err);
            // Hiển thị thông báo lỗi nếu cần
            alert("Có lỗi xảy ra khi tạo nội dung bằng AI!");
        }).finally(() => {
            // Kiểm tra xem đang tạo nội dung bằng AI chua
            isSend = false;
            contentInput.value = "";
            contentInput.placeholder = "Nhập yêu cầu cho AI (ví dụ: Viết bài về du lịch Vĩnh Long)";
            contentInput.disabled = false;
        });
});

function cleanHtml(htmlString) {
    // Bước 1: Xóa các chuỗi như ```html``` hoặc ``` ở đầu và cuối
    let cleaned = htmlString.replace(/```html|```/g, '');

    return cleaned;
}
