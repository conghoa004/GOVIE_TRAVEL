let idPost = null;

const escapeHtml = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
})[char]);

const formatDate = (value) => {
  if (!value) return "Chưa cập nhật";
  const parts = new Date(value).toLocaleString("vi-VN").split(" ");
  return `${parts[1] || ""} ${parts[0] || ""}`.trim();
};

function deletePost(id) {
  idPost = id;
  showMessageBox("Bạn có chắc muốn xóa bài viết này?");
}

function handleYesButton() {
  closeMessageBox();
  if (!idPost) return;
  fetch("/admin/quan-ly/bai-viet", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: idPost })
  })
    .then((res) => res.json())
    .then((result) => {
      if (result.result === true) showNotification("success", "Xóa bài viết thành công!", () => window.location.href = "/admin/quan-ly/bai-viet");
      else showNotification("error", "Xóa bài viết thất bại!");
    })
    .catch((error) => console.error("Lỗi xóa bài viết:", error));
}

function renderPosts(posts) {
  const tableBody = document.getElementById("postTableBody");
  if (!posts.length) {
    tableBody.innerHTML = `<tr><td colspan="5" class="no-data"><i class="fa-solid fa-folder-open" style="font-size:2rem;margin-bottom:10px;display:block;"></i>Không có dữ liệu bài viết</td></tr>`;
    return;
  }

  tableBody.innerHTML = posts.map((post) => {
    const id = escapeHtml(post.ID);
    const title = escapeHtml(post.Title || "Chưa có tiêu đề");
    const description = escapeHtml(post.Description || "Chưa có mô tả");
    const author = escapeHtml(post.FullName || "Tác giả");
    const category = escapeHtml(post.CategoryName || "Chưa phân loại");
    const thumbnail = escapeHtml(post.Thumbnail || "/img/icon/file.png");
    const isPublic = post.Status === "public";
    const highlighted = Boolean(post.Highlighted);
    return `<tr data-id="${id}">
      <td style="font-weight:700;color:#868CFF;">#${id}</td>
      <td><div class="post-profile"><div class="post-thumb-wrapper"><a href="/bai-viet?id=${id}" target="_blank"><img src="${thumbnail}" alt="Ảnh bìa" class="post-thumb"></a></div><div class="post-info-content"><h3>${title}</h3><div class="post-tags"><span class="tag-author"><i class="fa-solid fa-user-pen"></i> ${author}</span><span class="tag-category"><i class="fa-solid fa-folder-open"></i> ${category}</span></div><p class="post-desc">${description}</p><div class="post-meta-pills"><span><i class="fa-solid fa-eye"></i> ${Number(post.Views || 0).toLocaleString("vi-VN")}</span><span><i class="fa-solid fa-heart"></i> ${Number(post.Likes || 0).toLocaleString("vi-VN")}</span><span><i class="fa-solid fa-comments"></i> ${Number(post.TotalComments || 0).toLocaleString("vi-VN")}</span><span><i class="fa-solid fa-clock"></i> ${formatDate(post.CreateAt)}</span></div></div></div></td>
      <td><span class="badge-pill ${isPublic ? "status-active" : "status-inactive"}"><i class="${isPublic ? "fa-solid fa-globe" : "fa-solid fa-lock"}"></i>${isPublic ? "Công khai" : "Riêng tư"}</span></td>
      <td style="color:var(--text-muted);font-size:.88rem;">${formatDate(post.UpdateAt)}</td>
      <td style="text-align:center;"><div class="action-btn-grid"><a href="/admin/quan-ly/bai-viet/edit/?id=${id}" title="Chỉnh sửa bài viết"><button class="btn edit btn-circle" type="button"><i class="fa-solid fa-pen-to-square"></i></button></a><button class="btn delete btn-circle" type="button" onclick="deletePost('${id}')" title="Xóa bài viết"><i class="fa-solid fa-trash-can"></i></button><a href="/admin/quan-ly/binh-luan/?id=${id}" title="Quản lý bình luận"><button class="btn comment btn-circle" type="button"><i class="fa-solid fa-comments"></i></button></a><button class="btn ${highlighted ? "highlight" : "unhighlight"} btn-circle" type="button" title="${highlighted ? "Bỏ nổi bật" : "Đánh dấu bài viết nổi bật"}" onclick="highlightPost('${id}', this)"><i class="${highlighted ? "fa-solid fa-star" : "fa-regular fa-star"}"></i></button></div></td>
    </tr>`;
  }).join("");
}

function highlightPost(id, button) {
  fetch("/admin/quan-ly/bai-viet/edit-highlight", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  })
    .then((res) => res.json())
    .then((result) => {
      if (result.result !== true) return showNotification("error", "Lỗi cập nhật bài viết nổi bật!");
      const enabled = button.classList.toggle("highlight");
      button.classList.toggle("unhighlight", !enabled);
      button.title = enabled ? "Bỏ nổi bật" : "Đánh dấu bài viết nổi bật";
      button.querySelector("i").className = enabled ? "fa-solid fa-star" : "fa-regular fa-star";
      showNotification("success", "Cập nhật bài viết nổi bật thành công!");
    })
    .catch((error) => console.error("Lỗi cập nhật bài viết:", error));
}

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("postSearchInput");
  const status = document.getElementById("statusFilter");
  const category = document.getElementById("categoryFilter");
  const button = document.getElementById("searchButton");
  let timeout;
  const searchPosts = () => {
    clearTimeout(timeout);
    timeout = setTimeout(async () => {
      try {
        const response = await fetch("/admin/quan-ly/bai-viet/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: input.value.trim(), status: status.value, categoryName: category.value })
        });
        const data = await response.json();
        renderPosts(Array.isArray(data.result) ? data.result : []);
      } catch (error) {
        console.error("Lỗi tìm kiếm bài viết:", error);
        renderPosts([]);
      }
    }, 350);
  };
  input.addEventListener("input", searchPosts);
  status.addEventListener("change", searchPosts);
  category.addEventListener("change", searchPosts);
  button.addEventListener("click", searchPosts);
});
