const express = require('express');
const router = express.Router();

const likeController = require('../controllers/likeController');

// Route like bài viết
router.post('/', likeController.handleLike);

// Route lấy tất cả bài viết được like
router.get('/', likeController.getLikedPosts);

module.exports = router;