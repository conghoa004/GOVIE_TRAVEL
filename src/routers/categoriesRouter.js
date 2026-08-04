
const express = require('express');
const router = express.Router();

const categoriesController = require('../controllers/categoriesController');

// Route lấy danh mục theo slug
router.get('/', categoriesController.renderCategories);

module.exports = router;