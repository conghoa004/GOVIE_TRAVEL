let isDel = null;

const escapeHtml = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
})[char]);

const formatDate = (value, fallback) => {
  if (!value) return fallback;
  const parts = new Date(value).toLocaleString("vi-VN").split(" ");
  return `${parts[1] || ""} ${parts[0] || ""}`.trim() || fallback;
};

const renderUsers = (users) => {
  const userTableBody = document.getElementById("userTableBody");
  if (!users.length) {
    userTableBody.innerHTML = `<tr><td colspan="7" class="no-data"><i class="fa-solid fa-folder-open" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>Không tìm thấy dữ liệu người dùng nào</td></tr>`;
    return;
  }

  userTableBody.innerHTML = users.map((user) => {
    const id = escapeHtml(user.ID);
    const name = escapeHtml(user.FullName || "Chưa cập nhật");
    const email = escapeHtml(user.Email || "");
    const avatar = escapeHtml(user.Avatar || "/img/icon/user.png");
    const isAdmin = user.Role === "admin";
    const isActive = user.Status === "active";
    const roleName = isAdmin ? (user.Email === "conghoa247@gmail.com" ? "ROOT ADMIN" : "Admin") : "User";

    return `
      <tr data-id="${id}">
        <td style="font-weight: 700; color: #868CFF;">#${id}</td>
        <td><div class="user-profile"><div class="user-avatar-wrapper"><img src="${avatar}" alt="Avatar" class="user-avatar"></div><div class="user-info"><h4>${name}</h4><p><i class="fa-regular fa-envelope"></i> ${email}</p></div></div></td>
        <td><span class="badge-pill ${isAdmin ? "role-admin" : "role-user"}"><i class="${isAdmin ? "fa-solid fa-shield-halved" : "fa-solid fa-user"}"></i>${roleName}</span></td>
        <td><span class="badge-pill ${isActive ? "status-active" : "status-inactive"}"><i class="${isActive ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"}"></i>${isActive ? "Hoạt động" : "Bị khóa"}</span></td>
        <td style="color: var(--text-muted); font-size: .88rem;">${formatDate(user.CreatedAt, "Chưa tạo")}</td>
        <td style="color: var(--text-muted); font-size: .88rem;">${formatDate(user.UpdateAt, "Chưa cập nhật")}</td>
        <td style="text-align: center;"><div class="action-btn-group" style="justify-content: center;"><a href="/admin/quan-ly/nguoi-dung/edit/?id=${id}"><button class="btn edit btn-icon-action" type="button"><i class="fa-solid fa-pen-to-square"></i> Sửa</button></a><button class="btn delete btn-icon-action" type="button"><i class="fa-solid fa-trash-can"></i> Xóa</button></div></td>
      </tr>`;
  }).join("");
};

document.addEventListener("DOMContentLoaded", () => {
  const userTable = document.getElementById("userTableBody");
  const searchInput = document.getElementById("searchInput");
  const roleFilter = document.getElementById("roleFilter");
  const searchButton = document.getElementById("searchButton");
  let searchTimeout;

  userTable.addEventListener("click", (event) => {
    const editButton = event.target.closest(".btn.edit");
    if (editButton) return;

    const deleteButton = event.target.closest(".btn.delete");
    if (!deleteButton) return;

    isDel = deleteButton.closest("tr")?.dataset.id || null;
    if (isDel) showMessageBox("Bạn có chắc muốn xóa người dùng này?");
  });

  const searchUser = () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(async () => {
      try {
        const response = await fetch("/admin/quan-ly/nguoi-dung/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: searchInput.value.trim(), role: roleFilter.value })
        });
        const data = await response.json();
        renderUsers(Array.isArray(data.result) ? data.result : []);
      } catch (error) {
        console.error("Lỗi tìm kiếm người dùng:", error);
        renderUsers([]);
      }
    }, 350);
  };

  searchInput.addEventListener("input", searchUser);
  roleFilter.addEventListener("change", searchUser);
  searchButton.addEventListener("click", searchUser);
});

function handleYesButton() {
  closeMessageBox();
  if (!isDel) return;

  fetch("/admin/quan-ly/nguoi-dung", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userID: isDel })
  })
    .then((res) => res.json())
    .then((result) => {
      if (result.result === true) {
        showNotification("success", "Xóa người dùng thành công!", () => document.querySelector(`tr[data-id='${isDel}']`)?.remove());
      } else if (result.result === "errRoot") {
        showNotification("error", "Không thể xóa người dùng quản trị!");
      } else {
        showNotification("error", "Xóa người dùng thất bại!");
      }
    })
    .catch((error) => console.error("Lỗi xóa người dùng:", error));
}

function editUser(userID) {
  window.location.href = `nguoi-dung/edit?id=${userID}`;
}
