
const express = require('express');
const router = express.Router();

const postController = require('../controllers/postController');

// Route lấy sản phẩm theo id
router.get('/', postController.renderArticle);

// Route tìm kiếm bài viết
router.post('/tim-kiem', postController.searchPost);

module.exports = router;