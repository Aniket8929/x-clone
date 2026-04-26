const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const auth = require('../middleware/auth');

router.post('/', auth, postController.createPost);
router.get('/feed', auth, postController.getFeed);
router.get('/user/:userId', auth, postController.getUserPosts);
router.get('/:postId', auth, postController.getPost);
router.delete('/:postId', auth, postController.deletePost);
router.put('/:postId/like', auth, postController.likePost);
router.put('/:postId/repost', auth, postController.repost);
router.post('/:postId/comment', auth, postController.commentPost);

module.exports = router;