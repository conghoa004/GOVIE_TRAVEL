// Toggle menu mobile
const menuIcon = document.getElementById('menu-icon');
const navbar = document.querySelector('.navbar');

menuIcon.addEventListener('click', () => {
    navbar.classList.toggle('active');
});


// Dọn dẹp bộ nhớ
function clearUpdate(){
    fetch("/admin/quan-ly/don-dep-bo-nho", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            action: "clear"
        })
    })
        .then(res => res.json())
        .then(success => {
            if (success.result === true) {
                showNotification("success", `Đã xóa ${success.formattedSize}!`, () => {
                });
                return;
            }

            showNotification("error", "Dọn dẹp bộ nhớ thất bại!", () => {
            });
        })
        .catch(err => {
            console.log("Lỗi: " + err)
        })
}