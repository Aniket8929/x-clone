const Post = require('../models/Post');
const User = require('../models/User');

exports.getExplore = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate('author', 'name username bio')
      .populate('comments.author', 'name username');

    const scoredPosts = posts.map(post => {
      const engagementScore = (post.likes?.length || 0) + (post.reposts?.length || 0) + (post.comments?.length || 0);
      return { post, engagementScore };
    });

    scoredPosts.sort((a, b) => b.engagementScore - a.engagementScore);

    res.json(scoredPosts.map(sp => sp.post));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.search = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ error: 'Search query is required.' });
    }

    const searchRegex = new RegExp(q.trim(), 'i');

    const posts = await Post.find({
      $or: [
        { text: { $regex: searchRegex } },
        { 'author.name': { $regex: searchRegex } },
        { 'author.username': { $regex: searchRegex } }
      ]
    })
      .sort({ createdAt: -1 })
      .populate('author', 'name username bio')
      .populate('comments.author', 'name username');

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getTrendingUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ followers: -1 })
      .limit(5);

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};