// Toggle menu mobile
const menuIcon = document.getElementById('menu-icon');
const navbar = document.querySelector('.navbar');
const searchBar = document.querySelector('.search-bar');
menuIcon.addEventListener('click', () => {
    navbar.classList.toggle('active');
    searchBar.classList.toggle('active');
});

// XỬ LÝ TIMG KIẾM
const searchInput = document.querySelector('.search-bar input');
const searchBtn = document.querySelector('.search-bar button');
const searchResults = document.getElementById('search-results');
const resultsList = document.getElementById('results-list');
const noResults = document.getElementById('no-results');
const filterBtn = document.getElementById('filter-btn');
const filterDropdown = document.getElementById('filter-dropdown');
let selectedProvince = ''; // Mặc định rỗng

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

// Hiển thị danh sách tinh
const provinceSelect = document.querySelector("#filter-dropdown");
let html = `<li><a href="#" data-province="">Tất cả</a></li>`;

provinces.forEach(province => {
    html += `<li><a href="#" data-province="${province}">${province}</a></li>`;
});

provinceSelect.innerHTML = html;

// Xử lý sự kiện khi nhập vào ô tìm kiếm
let searchTimeout;

searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout); // Xóa timeout cũ nếu có

    const query = searchInput.value.trim();

    if (query) {
        searchTimeout = setTimeout(() => {
            performSearch(query, selectedProvince);
            searchResults.classList.add('active');
        }, 500); // Chờ 500ms trước khi gọi hàm
    } else {
        searchResults.classList.remove('active');
    }
});

// Ẩn kết quả khi click ra ngoài
document.addEventListener('click', (e) => {
    if (!searchBar.contains(e.target)) {
        searchResults.classList.remove('active');
        filterDropdown.classList.remove('active');
    }
});

// Hiển thị kết quả khi click vào ô tìm kiếm
searchInput.addEventListener('focus', () => {
    if (searchInput.value.trim()) {
        searchResults.classList.add('active');
    }
});

// Xử lý nút lọc tỉnh thành
filterBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    filterDropdown.classList.toggle('active');
});

// Xử lý khi chọn tỉnh thành từ dropdown
filterDropdown.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.tagName === 'A') {
        e.preventDefault();
        selectedProvince = e.target.getAttribute('data-province');
        filterBtn.innerHTML = `<i class="fas fa-filter"></i> ${e.target.textContent}`;
        filterDropdown.classList.remove('active');
        const query = searchInput.value.trim();
        if (query) {
            performSearch(query, selectedProvince);
        }
    }
});

// Hàm hiển thị kết quả tìm kiếm
async function performSearch(query, province) {
    // Biến lưu kết quả tìm kiếm
    let filteredResults = null;

    // Gọi API lấy kết quả tìm kiếm
    await fetch("/bai-viet/tim-kiem", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ key: query, province: province })
    })
        .then(response => response.json())
        .then(data => {
            if (data.result) {
                filteredResults = data.result;
            }
        })
        .catch(error => {
            console.error("Error:", error);
        });

    if (filteredResults.length > 0) {
        resultsList.innerHTML = filteredResults.map(item => `
            <a href="/bai-viet?id=${item.ID}" class="result-item">
            <img src="${item.Thumbnail}" alt="${item.Title}">
            <div class="result-item-content">
                <h3>${item.Title}</h3>
                <p>${item.Description}</p>
                <div class="meta">
                <span><i class="fas fa-clock"></i>${new Date(item.CreateAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</span>
                <span><i class="fas fa-eye"></i>${item.Views} lượt xem</span>
                </div>
            </div>
            </a>
      `).join('');
        noResults.style.display = 'none';
        resultsList.style.display = 'block';
    } else {
        noResults.style.display = 'block';
        resultsList.style.display = 'none';
    }
}

// XỬ LÝ TÌM KIẾM BẰNG GIỢNG NÓI
document.querySelector('.voice-search-btn').addEventListener('click', () => {
    if ('webkitSpeechRecognition' in window) {
        const recognition = new webkitSpeechRecognition();
        recognition.lang = 'vi-VN'; // Ngôn ngữ tiếng Việt
        recognition.onresult = async (event) => {
            const transcript = await event.results[0][0].transcript;
            document.querySelector('.search-bar input').value = transcript;

            // Thực hành tìm kiếm bằng giọng nói
            performSearch(transcript, "");

            // Hiển thị kết quả tìm kiếm
            searchResults.classList.add('active');
        };

        recognition.start();
    } else {
        showNotification("error", "Trình duyệt không hỗ trợ tìm kiếm bằng giọng nói!");
    }
});