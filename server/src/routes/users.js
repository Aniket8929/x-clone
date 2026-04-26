const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

router.get('/:userId', auth, userController.getUser);
router.get('/username/:username', auth, userController.getUserByUsername);
router.put('/:userId/follow', auth, userController.followUser);
router.put('/profile', auth, userController.updateProfile);
router.get('/suggested/users', auth, userController.getSuggestedUsers);
router.get('/:userId/stats', auth, userController.getUserStats);

module.exports = router;