// Gửi bình luận chính
document.getElementById('submitComment').addEventListener('click', async () => {
    const commentText = document.getElementById('commentText').value.trim();
    if (!commentText) {
        showNotification('info', 'Vui lòng nhập nội dung bình luận.');
        return;
    }

    // Lấy ID của bài viết
    const postID = document.querySelector(".comment-form").getAttribute("data-id");

    fetch('/comment/add-main', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: commentText, postID: postID })
    })
        .then(response => response.json())
        .then(data => {
            // Hiển thị thông báo lỗi nếu có (cần đăng nhập)
            if (data.error) {
                showNotification('info', data.error);
                return;
            }

            // Thông bao bình luận đã được gửi
            if (data.success) {
                showNotification('success', "Bình luận của bạn đã được gửi.", () => {
                    window.location.reload();
                });
                return;
            }
        })
        .catch(error => {
            console.error('Error:', error);
        })
});

// Xử lý nút trả lời
function attachReplyEvent(button) {
    button.addEventListener('click', function () {
        const commentDiv = this.closest('.comment'); // Tìm phần tử cha gần nhất có class là "comment"
        const replySection = commentDiv.querySelector('.reply-section'); // Tìm phần tử con có class là "reply-section"
        const commentId = this.dataset.id; // Lấy ID của bình luận

        // Nếu chưa có form trả lời thì tạo mới
        if (!replySection.querySelector('.reply-form')) {
            const replyForm = document.createElement('div');
            replyForm.classList.add('reply-form');
            replyForm.innerHTML = `
          <textarea class="reply-text" placeholder="Viết trả lời..."></textarea>
          <button class="submit-reply">Gửi trả lời</button>
            `;
            replySection.appendChild(replyForm);

            // Xử lý khi nhấn nút "Gửi trả lời"
            replyForm.querySelector('.submit-reply').addEventListener('click', async () => {
                const replyText = replyForm.querySelector('.reply-text').value.trim();
                if (!replyText) {
                    showNotification('info', 'Vui lòng nhập nội dung trả lời.');
                    return;
                }

                fetch('/comment/add-reply', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ commentId: commentId, content: replyText })
                })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            showNotification('success', 'Trả lời của bạn đã được gửi.', () => { window.location.reload(); });
                        }
                    })
                    .catch(error => { console.error('Error:', error); });
            });
        }
    });
}

// Xử lý chỉnh sửa
function attachEditDeleteEvents(element) {
    element.querySelectorAll('.edit-btn, .edit-reply-btn').forEach(editBtn => {
        editBtn.addEventListener('click', function () {
            const id = this.dataset.id;
            const isReply = this.classList.contains('edit-reply-btn');

            // Chỉ tìm trong phạm vi bình luận hiện tại
            const commentContainer = this.closest('.comment, .reply-comment');
            const contentP = commentContainer.querySelector('p');
            const currentContent = contentP.textContent;

            // Nếu chưa có form chỉnh sửa thì tạo mới
            if (!commentContainer.querySelector('.edit-form')) {
                const editForm = document.createElement('div');
                editForm.classList.add('edit-form');
                editForm.innerHTML = `
                    <textarea class="edit-text">${currentContent}</textarea>
                    <div class="edit-actions">
                        <button class="submit-edit">Lưu</button>
                        <button class="cancel-edit">Hủy</button>
                    </div>
                `;
                
                contentP.style.display = 'none';
                commentContainer.insertBefore(editForm, contentP.nextSibling);

                // Xử lý khi nhấn "Lưu"
                editForm.querySelector('.submit-edit').addEventListener('click', async () => {
                    const newContent = editForm.querySelector('.edit-text').value.trim();
                    if (!newContent) {
                        showNotification('info', 'Vui lòng nhập nội dung.');
                        return;
                    }

                    // Gửi request cập nhật bình luận
                    const endpoint = isReply ? `/comment/put-reply` : `/comment/put-main`;

                    fetch(endpoint, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id, content: newContent })
                    })
                        .then(response => response.json())
                        .then(data => {
                            if (data.success) {
                                showNotification('success', 'Bình luận đã được cập nhật.', () => {
                                    window.location.reload();
                                });
                            }
                        })
                        .catch(error => console.error('Error:', error));
                });

                // Xử lý khi nhấn "Hủy"
                editForm.querySelector('.cancel-edit').addEventListener('click', () => {
                    editForm.remove();
                    contentP.style.display = 'block';
                });
            }
        });
    });
}

// Biến toàn cục chứa thông tin cần xóa
let idComment = null;
let typeComment = null;

// Khui nhấn nút xóa
function deleteComment(id, type) {
    idComment = id;
    typeComment = type;
    showMessageBox('Bạn có chắc muốn xóa bình luận này?');
}

// Xử lý xóa bình luận
function handleYesButton() {
    const endpoint = typeComment == "main" ? `/comment/delete-main` : `/comment/delete-reply`;
    console.log(endpoint);

    // Gửi request xóa bình luận
    fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: idComment })
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification('success', 'Bình luận đã được xóa.', () => {
                    window.location.reload();
                });
            }
        })
        .catch(error => {
            console.error('Error:', error);
        });
}

// Gắn sự kiện cho các nút hiện có
document.querySelectorAll('.reply-btn').forEach(attachReplyEvent);
document.querySelectorAll('.comment, .reply-comment').forEach(attachEditDeleteEvents);