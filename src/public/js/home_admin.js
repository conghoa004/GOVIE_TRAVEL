// ==================================================
// CHART.JS COMMON CONFIGURATION & STYLING
// ==================================================

// Global Chart Defaults
Chart.defaults.font.family = "'Plus Jakarta Sans', 'Poppins', sans-serif";
Chart.defaults.color = '#A3AED0';

// Custom Tooltip Styling
const customTooltipConfig = {
    backgroundColor: '#1B2559',
    titleColor: '#FFFFFF',
    bodyColor: '#A3AED0',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    padding: 12,
    boxPadding: 6,
    usePointStyle: true,
    titleFont: { size: 13, weight: '700' },
    bodyFont: { size: 12, weight: '500' },
    cornerRadius: 10
};

// ==================================================
// 1. TOP ARTICLES CHART (BAR CHART)
// ==================================================
const ctxTopArticles = document.getElementById('topArticlesChart');
if (ctxTopArticles) {
    const ctx = ctxTopArticles.getContext('2d');
    
    // Gradient fill for bars
    const gradientBar = ctx.createLinearGradient(0, 0, 0, 300);
    gradientBar.addColorStop(0, '#FF7657');
    gradientBar.addColorStop(1, '#FF5A36');

    const rawLabels = hostPosts.map(post => post.Title || 'Bài viết');
    const truncatedLabels = rawLabels.map(title => title.length > 18 ? title.substring(0, 18) + '...' : title);

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: truncatedLabels,
            datasets: [{
                label: 'Lượt xem',
                data: hostPosts.map(post => parseInt(post.Views) || 0),
                backgroundColor: gradientBar,
                borderColor: '#FF5A36',
                borderWidth: 0,
                borderRadius: 10,
                borderSkipped: false,
                barThickness: 28
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...customTooltipConfig,
                    callbacks: {
                        title: function(tooltipItems) {
                            const index = tooltipItems[0].dataIndex;
                            return rawLabels[index] || '';
                        },
                        label: function(context) {
                            return ` Lượt xem: ${context.raw.toLocaleString('vi-VN')}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        color: '#1B2559',
                        font: { size: 11, weight: '600' }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(226, 232, 240, 0.6)' },
                    ticks: {
                        color: '#A3AED0',
                        font: { size: 11, weight: '600' },
                        precision: 0
                    }
                }
            },
            animation: {
                duration: 1200,
                easing: 'easeOutQuart'
            }
        }
    });
}

// ==================================================
// 2. TOP USERS CHART (HORIZONTAL BAR CHART)
// ==================================================
const ctxTopUsers = document.getElementById('topUsersChart');
if (ctxTopUsers) {
    const ctx = ctxTopUsers.getContext('2d');

    // Gradient fill for horizontal bars
    const gradientUserBar = ctx.createLinearGradient(0, 0, 400, 0);
    gradientUserBar.addColorStop(0, '#05CD99');
    gradientUserBar.addColorStop(1, '#00B584');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topUsers.map(u => u.FullName || 'Thành viên'),
            datasets: [{
                label: 'Số tương tác',
                data: topUsers.map(u => parseInt(u.TotalInteractions) || 0),
                backgroundColor: gradientUserBar,
                borderRadius: 8,
                barThickness: 22
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...customTooltipConfig,
                    callbacks: {
                        label: function(context) {
                            const index = context.dataIndex;
                            const user = topUsers[index];
                            if (user) {
                                return [
                                    ` Tổng tương tác: ${context.raw}`,
                                    `   👍 Thích: ${user.TotalLikes || 0}`,
                                    `   💬 Bình luận: ${user.TotalComments || 0}`,
                                    `   ↩ Phản hồi: ${user.TotalReplies || 0}`
                                ];
                            }
                            return ` Tương tác: ${context.raw}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    grid: { color: 'rgba(226, 232, 240, 0.6)' },
                    ticks: {
                        color: '#A3AED0',
                        font: { size: 11, weight: '600' },
                        precision: 0
                    }
                },
                y: {
                    grid: { display: false },
                    ticks: {
                        color: '#1B2559',
                        font: { size: 12, weight: '600' }
                    }
                }
            },
            animation: {
                duration: 1200,
                easing: 'easeOutQuart'
            }
        }
    });
}

// ==================================================
// 3. CATEGORY DISTRIBUTION CHART (DOUGHNUT CHART)
// ==================================================
const ctxCategory = document.getElementById('categoryDistributionChart');
if (ctxCategory) {
    const ctx = ctxCategory.getContext('2d');

    const categoryColors = [
        '#4318FF', // Indigo
        '#FF7657', // Coral
        '#05CD99', // Emerald
        '#FFB547', // Amber
        '#39B0FF'  // Cyan
    ];

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: totalPostOfCategory.map(c => c.CategoryName || 'Danh mục'),
            datasets: [{
                data: totalPostOfCategory.map(c => parseInt(c.total) || 0),
                backgroundColor: categoryColors,
                borderWidth: 4,
                borderColor: '#FFFFFF',
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '68%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#1B2559',
                        font: { size: 12, weight: '600' },
                        padding: 16,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    ...customTooltipConfig,
                    callbacks: {
                        label: function(context) {
                            return ` ${context.label}: ${context.raw.toLocaleString('vi-VN')} lượt xem`;
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });
}

// ==================================================
// 4. TOP LOCATIONS CHART (BAR CHART)
// ==================================================
const ctxTopLocations = document.getElementById('topLocationsChart');
if (ctxTopLocations) {
    const ctx = ctxTopLocations.getContext('2d');

    const gradientLocBar = ctx.createLinearGradient(0, 0, 0, 300);
    gradientLocBar.addColorStop(0, '#39B0FF');
    gradientLocBar.addColorStop(1, '#1789FC');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topLocations.map(loc => loc.Location || 'Địa điểm'),
            datasets: [{
                label: 'Lượt xem',
                data: topLocations.map(loc => parseInt(loc.TotalViews) || 0),
                backgroundColor: gradientLocBar,
                borderRadius: 10,
                barThickness: 28
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...customTooltipConfig,
                    callbacks: {
                        label: function(context) {
                            return ` Lượt xem: ${context.raw.toLocaleString('vi-VN')}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        color: '#1B2559',
                        font: { size: 11, weight: '600' }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(226, 232, 240, 0.6)' },
                    ticks: {
                        color: '#A3AED0',
                        font: { size: 11, weight: '600' },
                        precision: 0
                    }
                }
            },
            animation: {
                duration: 1200,
                easing: 'easeOutQuart'
            }
        }
    });
}

// ==================================================
// 5. MONTHLY VIEWS CHART (SMOOTH AREA LINE CHART)
// ==================================================
const ctxMonthlyViews = document.getElementById('monthlyViewsChart');
if (ctxMonthlyViews) {
    const ctx = ctxMonthlyViews.getContext('2d');

    // Gradient fill under the line
    const gradientLineArea = ctx.createLinearGradient(0, 0, 0, 300);
    gradientLineArea.addColorStop(0, 'rgba(67, 24, 255, 0.35)');
    gradientLineArea.addColorStop(1, 'rgba(67, 24, 255, 0.0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: statistics.map(stat => stat.Days || stat.Day),
            datasets: [{
                label: 'Lượt truy cập',
                data: statistics.map(stat => parseInt(stat.Counts) || 0),
                borderColor: '#4318FF',
                borderWidth: 3,
                backgroundColor: gradientLineArea,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 7,
                pointBackgroundColor: '#4318FF',
                pointBorderColor: '#FFFFFF',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    ...customTooltipConfig,
                    callbacks: {
                        label: function(context) {
                            return ` Truy cập: ${context.raw.toLocaleString('vi-VN')} lượt`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        color: '#A3AED0',
                        font: { size: 10, weight: '600' },
                        maxRotation: 0
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(226, 232, 240, 0.6)' },
                    ticks: {
                        color: '#A3AED0',
                        font: { size: 11, weight: '600' },
                        precision: 0
                    }
                }
            },
            animation: {
                duration: 1200,
                easing: 'easeOutQuart'
            }
        }
    });
}

// ==================================================
// FILTER BUTTON EVENT LISTENER
// ==================================================
const filterBtn = document.getElementById('filterButton');
if (filterBtn) {
    filterBtn.addEventListener('click', () => {
        const month = document.getElementById('filterMonth').value;
        const year = document.getElementById('filterYear').value;
        window.location.href = `/admin?month=${month}&year=${year}`;
    });
}