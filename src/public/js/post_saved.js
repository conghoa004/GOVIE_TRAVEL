// XỬ LÝ XÓA BÀI VIẾT ĐÃ LIKE
function removeSaved(postID, evt) {
    evt.stopPropagation();

    // Gửi request lên server
    fetch("/bookmark", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postID: postID })
    })
        .then(response => response.json())
        .then(data => {
            // Xuất lý nếu chưa đăng nhập
            if (data.error) {
                showNotification('info', "Vui lòng đăng nhập hệ thống");
            }

            // Thông báo đã xóa bài viết
            if (data.success) {
                showNotification('success', "Xóa bài viết thành công!", () => {
                    window.location.reload();
                });
                return;
            }
        })
        .catch(error => console.error('Error:', error));
}