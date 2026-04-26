const express = require('express');
const router = express.Router();
const exploreController = require('../controllers/exploreController');
const auth = require('../middleware/auth');

router.get('/', auth, exploreController.getExplore);
router.get('/search', auth, exploreController.search);
router.get('/trending/users', auth, exploreController.getTrendingUsers);

module.exports = router;