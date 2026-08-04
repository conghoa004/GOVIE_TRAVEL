let isDel = null;

const escapeHtml = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
})[char]);

const formatDate = (value, fallback) => {
  if (!value) return fallback;
  const parts = new Date(value).toLocaleString("vi-VN").split(" ");
  return `${parts[1] || ""} ${parts[0] || ""}`.trim() || fallback;
};

function deleteCategory(id) {
  isDel = id;
  showMessageBox("Bạn có chắc muốn xóa danh mục này?");
}

function handleYesButton() {
  closeMessageBox();
  if (!isDel) return;

  fetch("/admin/quan-ly/danh-muc", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ categoryID: isDel })
  })
    .then((res) => res.json())
    .then((result) => {
      if (result.result === true) {
        showNotification("success", "Xóa danh mục thành công!", () => window.location.href = "/admin/quan-ly/danh-muc");
      } else {
        showNotification("error", "Xóa danh mục thất bại!");
      }
    })
    .catch((error) => console.error("Lỗi xóa danh mục:", error));
}

function updateCategoryTable(categories) {
  const tableBody = document.getElementById("categoryTableBody");
  if (!categories.length) {
    tableBody.innerHTML = `<tr><td colspan="5" class="no-data"><i class="fa-solid fa-folder-open" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>Không tìm thấy dữ liệu danh mục nào</td></tr>`;
    return;
  }

  tableBody.innerHTML = categories.map((category) => {
    const id = escapeHtml(category.ID);
    const name = escapeHtml(category.CategoryName || "Chưa đặt tên");
    const description = escapeHtml(category.Description || "Chưa có thông tin mô tả danh mục");
    const image = escapeHtml(category.CategoryImage || "/img/default-category.png");
    return `<tr>
      <td style="font-weight: 700; color: #868CFF;">#${id}</td>
      <td><div class="category-profile"><img src="${image}" alt="Hình ảnh danh mục" class="category-thumb"><div class="category-info"><h4>${name}</h4><p>${description}</p></div></div></td>
      <td style="color: var(--text-muted); font-size: .88rem;">${formatDate(category.CreatedAt, "Chưa tạo")}</td>
      <td style="color: var(--text-muted); font-size: .88rem;">${formatDate(category.UpdatedAt, "Chưa cập nhật")}</td>
      <td style="text-align: center;"><div class="action-btn-group" style="justify-content: center;"><a href="/admin/quan-ly/danh-muc/edit/?id=${id}"><button class="btn edit btn-icon-action" type="button"><i class="fa-solid fa-pen-to-square"></i> Sửa</button></a><button class="btn delete btn-icon-action" type="button" onclick="deleteCategory('${id}')"><i class="fa-solid fa-trash-can"></i> Xóa</button></div></td>
    </tr>`;
  }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const inputSearch = document.getElementById("categorySearchInput");
  const searchButton = document.getElementById("searchButton");
  let timeout;

  const searchCategories = () => {
    clearTimeout(timeout);
    timeout = setTimeout(async () => {
      try {
        const response = await fetch("/admin/quan-ly/danh-muc/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: inputSearch.value.trim() })
        });
        const data = await response.json();
        updateCategoryTable(Array.isArray(data.categories) ? data.categories : []);
      } catch (error) {
        console.error("Lỗi tìm kiếm danh mục:", error);
        updateCategoryTable([]);
      }
    }, 350);
  };

  inputSearch.addEventListener("input", searchCategories);
  searchButton.addEventListener("click", searchCategories);
});
