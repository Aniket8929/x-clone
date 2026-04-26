const User = require('../models/User');
const Post = require('../models/Post');
const { createNotification } = require('./notificationsController');

exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserByUsername = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.followUser = async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.userId);

    if (!targetUser) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (targetUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ error: 'You cannot follow yourself.' });
    }

    const isFollowing = req.user.following.includes(targetUser._id);

    if (isFollowing) {
      req.user.following = req.user.following.filter(id => id.toString() !== targetUser._id.toString());
      targetUser.followers = targetUser.followers.filter(id => id.toString() !== req.user._id.toString());
    } else {
      req.user.following.push(targetUser._id);
      targetUser.followers.push(req.user._id);
      await createNotification(targetUser._id, req.user._id, 'follow');
    }

    await req.user.save();
    await targetUser.save();

    const updatedUser = await User.findById(targetUser._id).select('-password');
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, username, bio } = req.body;

    if (!name || !username) {
      return res.status(400).json({ error: 'Name and username are required.' });
    }

    const existingUser = await User.findOne({
      username,
      _id: { $ne: req.user._id }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Username is already taken.' });
    }

    req.user.name = name;
    req.user.username = username.toLowerCase();
    req.user.bio = bio || '';

    await req.user.save();

    const updatedUser = await User.findById(req.user._id).select('-password');
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSuggestedUsers = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);

    const users = await User.find({
      _id: {
        $nin: [...currentUser.following, req.user._id]
      }
    })
    .select('-password')
    .limit(5);

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserStats = async (req, res) => {
  try {
    const userId = req.params.userId;

    const posts = await Post.find({ author: userId });
    const postCount = posts.length;

    const user = await User.findById(userId).select('followers following');

    res.json({
      postsCount: postCount,
      followersCount: user.followers.length,
      followingCount: user.following.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};