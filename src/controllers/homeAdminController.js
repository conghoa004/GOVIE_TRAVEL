const homeModel = require('../models/homeModel');

const homeAdminController = {
    // Tuyến đường trang chủ (Admin) => Trang phân tích thống kê
    renderHomeAdmin: async (req, res) => {
        const currentDate = new Date();
        const month = req.query.month ? parseInt(req.query.month) : (currentDate.getMonth() + 1);
        const year = req.query.year ? parseInt(req.query.year) : currentDate.getFullYear();

        try {
            // Thực thi song song tất cả các truy vấn với fallback an toàn cho từng truy vấn
            const [
                totalViews,
                totalPosts,
                totalUsers,
                totalLikes,
                hotPosts,
                topUsers,
                totalPostOfCategory,
                statistics,
                years,
                topLocations,
                topBookmarks,
                recentActivities
            ] = await Promise.all([
                homeModel.getTotalViews(month, year).catch(err => { console.error("Lỗi getTotalViews:", err); return { total: 0 }; }),
                homeModel.getTotalPosts(month, year).catch(err => { console.error("Lỗi getTotalPosts:", err); return { total: 0 }; }),
                homeModel.getTotalUsers(month, year).catch(err => { console.error("Lỗi getTotalUsers:", err); return { total: 0 }; }),
                homeModel.getTotalLikes(month, year).catch(err => { console.error("Lỗi getTotalLikes:", err); return { total: 0 }; }),
                homeModel.getHotPost(month, year).catch(err => { console.error("Lỗi getHotPost:", err); return []; }),
                homeModel.getTopUsers(month, year).catch(err => { console.error("Lỗi getTopUsers:", err); return []; }),
                homeModel.getTotalPostOfCategory(month, year).catch(err => { console.error("Lỗi getTotalPostOfCategory:", err); return []; }),
                homeModel.getStatistics(month, year).catch(err => { console.error("Lỗi getStatistics:", err); return []; }),
                homeModel.getYear().catch(err => { console.error("Lỗi getYear:", err); return []; }),
                homeModel.getTopLocations(month, year).catch(err => { console.error("Lỗi getTopLocations:", err); return []; }),
                homeModel.getTopBookmarks().catch(err => { console.error("Lỗi getTopBookmarks:", err); return []; }),
                homeModel.getRecentActivities().catch(err => { console.error("Lỗi getRecentActivities:", err); return []; })
            ]);

            const yearList = (years && years.length > 0) ? years : [{ year: year }];

            res.render('admin/home_admin', {
                years: yearList,
                totalViews: totalViews || { total: 0 },
                totalPosts: totalPosts || { total: 0 },
                totalUsers: totalUsers || { total: 0 },
                totalLikes: totalLikes || { total: 0 },
                hotPosts: hotPosts || [],
                topUsers: topUsers || [],
                totalPostOfCategory: totalPostOfCategory || [],
                statistics: statistics || [],
                topLocations: topLocations || [],
                topBookmarks: topBookmarks || [],
                recentActivities: recentActivities || [],
                month: month,
                year: year
            });
        } catch (error) {
            console.error("Lỗi khi tải trang quản trị admin:", error);
            res.render('admin/home_admin', {
                years: [{ year: year }],
                totalViews: { total: 0 },
                totalPosts: { total: 0 },
                totalUsers: { total: 0 },
                totalLikes: { total: 0 },
                hotPosts: [],
                topUsers: [],
                totalPostOfCategory: [],
                statistics: [],
                month: month,
                year: year
            });
        }
    },
}

module.exports = homeAdminController;