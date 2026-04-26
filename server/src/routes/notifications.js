const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notificationsController');
const auth = require('../middleware/auth');

router.get('/', auth, notificationsController.getNotifications);
router.put('/read', auth, notificationsController.markAsRead);
router.put('/read/all', auth, notificationsController.markAllAsRead);
router.get('/unread-count', auth, notificationsController.getUnreadCount);

module.exports = router;