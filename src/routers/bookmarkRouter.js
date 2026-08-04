const express = require('express');
const router = express.Router();

const bookmarkController = require('../controllers/bookmarkController');

// Route lưu bài viết
router.post('/', bookmarkController.addBookmark);

// Route lấy tất cả bài viết đã lưu
router.get('/', bookmarkController.getSavedPosts);

module.exports = router;