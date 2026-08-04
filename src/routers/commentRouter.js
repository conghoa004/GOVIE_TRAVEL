const commentController = require('../controllers/commentController');
const express = require('express');
const router = express.Router();

router.post('/add-main', commentController.addComment);
router.post('/add-reply', commentController.addReply);
router.delete('/delete-main', commentController.deleteMainComment);
router.delete('/delete-reply', commentController.deleteReply);
router.put('/put-reply', commentController.putReply);
router.put('/put-main', commentController.putMainComment);

module.exports = router;