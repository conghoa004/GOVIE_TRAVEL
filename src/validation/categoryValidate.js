// ==========KIỂM TRA DỮ LIỆU TỪ NGƯỜI DÙNG=========
const categoryValidate = {
    // Kiểm tra tên danh mục có hợp lệ không
    isValidCategoryName : (categoryName) => {
        return categoryName && categoryName.trim().length >= 3; // Không được rỗng && ít nhất 3 kí tự
    },

    // Kiểm tra mô tả có hợp lệ không
    isValidDescription : (description) => {
        return description && description.trim().length >= 10; // Không được rỗng ít nhất 10 kí tự
    },
}

module.exports = categoryValidate;