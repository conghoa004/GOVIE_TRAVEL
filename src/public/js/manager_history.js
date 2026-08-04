// XÓA LỊCH SỬ HÀNH ĐỘNG
let isDel = null;
function deleteHistory(id) {
    // Lưu lại id user để xóa nếu người dùng xác nhận là xóa
    isDel = id;

    // Hiển thị hộp thoại xác nhận xóa
    showMessageBox("Bạn có chắc muốn xóa lịch sử này ?");
}

// XÓA LỊCH SỬ HÀNH ĐỘNG
function handleYesButton() {
    closeMessageBox();
    if (isDel != null) {
        fetch("/admin/quan-ly/lich-su-truy-cap", {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id: isDel })
        })
            .then(res => res.json())
            .then(success => {
                if (success.result === true) {
                    showNotification("success", "Xóa lịch sử thân công!", () => {
                        window.location.reload();
                    });
                } else {
                    showNotification("error", "Xóa lịch sử thất bại!", () => {
                    });
                }
            })
            .catch(err => {
                console.log("Lỗi: " + err)
            })
    }
}

// TÌM KIẾM LỊCH SỬ HÀNH ĐỘNG
const searchButton = document.getElementById("searchButton");
const logSearchInput = document.getElementById("logSearchInput");
const actionFilter = document.getElementById("actionFilter");
const entityFilter = document.getElementById("entityFilter");
const adminFilter = document.getElementById("adminFilter");

// Gán sự kiện cho nút tìm kiếm
logSearchInput.addEventListener("input", searchLog);
actionFilter.addEventListener("change", searchLog);
entityFilter.addEventListener("change", searchLog);
adminFilter.addEventListener("change", searchLog);
searchButton.addEventListener("click", searchLog);

// Hàm xử lý tìm kiếm
let debounceTimeout;

function debounce(func, delay) {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(func, delay);
}

function searchLog() {
    debounce(() => {
        const logSearchInput = document.getElementById("logSearchInput").value.trim();
        const actionFilter = document.getElementById("actionFilter").value;
        const entityFilter = document.getElementById("entityFilter").value;
        const adminFilter = document.getElementById("adminFilter").value;

        // Gửi yêu cầu tìm kiếm đến server
        fetch(`/admin/quan-ly/lich-su-truy-cap/search`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ logSearchInput, actionFilter, entityFilter, adminFilter })
        })
            .then(response => response.json())
            .then(data => {
                if (data.result) {
                    updateInterface(data.result, data.email);
                }
            })
            .catch(error => {
                console.error(error);
            });
    }, 500); // Chỉ gọi hàm sau 500ms kể từ lần nhập cuối cùng
}

// Hàm cập nhật giao diện
function updateInterface(historys, email) {
    let logTableBody = document.getElementById("logTableBody");

    let html = "";

    if (historys && historys.length > 0) {
        historys.forEach(history => {
            const CreatedAt = new Date(history.CreatedAt).toLocaleString('vi-VN').split(" ");
            const actionType = history.ActionType.toLowerCase();
            const actionIcon = actionType === 'add' ? 'fa-solid fa-plus' : actionType === 'edit' ? 'fa-solid fa-pen' : 'fa-solid fa-trash';

            html += `
                <tr>
                    <td>
                        <div class="admin-profile-pill">
                            <i class="fa-solid fa-user-gear"></i>
                            ${history.FullName}
                        </div>
                    </td>
                    <td style="text-align: center;">
                        <span class="action-badge-circle ${actionType}" title="${history.ActionType}">
                            <i class="${actionIcon}"></i>
                        </span>
                    </td>
                    <td>
                        <span class="entity-tag">${history.Entity}</span>
                    </td>
                    <td style="line-height: 1.5; color: var(--text-dark);">${history.Description}</td>
                    <td style="color: var(--text-muted); font-size: 0.88rem;">
                        <i class="fa-regular fa-clock"></i> ${CreatedAt[1]} ${CreatedAt[0]}
                    </td>
                    ${email === 'conghoa247@gmail.com' ? `
                        <td style="text-align: center;">
                            <button class="btn-delete-log delete-btn" onclick="deleteHistory('${history.ID}')">
                                <i class="fa-solid fa-trash-can"></i> Xóa
                            </button>
                        </td>`
                    : ""}
                </tr>
            `;
        });
    } else {
        html = `
            <tr>
                <td colspan="6" class="no-data">
                    <i class="fa-solid fa-folder-open" style="font-size: 2rem; margin-bottom: 10px; display: block;"></i>
                    Chưa có nhật ký hoạt động nào
                </td>
            </tr>
        `;
    }

    logTableBody.innerHTML = html;
}