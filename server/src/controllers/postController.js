const Post = require('../models/Post');
const User = require('../models/User');
const { createNotification } = require('./notificationsController');

exports.createPost = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Post text is required.' });
    }

    if (text.length > 280) {
      return res.status(400).json({ error: 'Post must be 280 characters or less.' });
    }

    const post = new Post({
      author: req.user._id,
      text: text.trim()
    });

    await post.save();
    await post.populate('author', 'name username bio');

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getFeed = async (req, res) => {
  try {
  
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate('author', 'name username bio')
      .populate('comments.author', 'name username');
      console.log(posts)

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({ author: req.params.userId })
      .sort({ createdAt: -1 })
      .populate('author', 'name username bio')
      .populate('comments.author', 'name username');

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
      .populate('author', 'name username bio')
      .populate('comments.author', 'name username');

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only delete your own posts.' });
    }

    await Post.findByIdAndDelete(req.params.postId);
    res.json({ message: 'Post deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const isLiked = post.likes.includes(req.user._id);

    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
      await createNotification(post.author._id, req.user._id, 'like', post._id);
    }

    await post.save();
    await post.populate('author', 'name username bio');
    await post.populate('comments.author', 'name username');

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.repost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const isReposted = post.reposts.includes(req.user._id);

    if (isReposted) {
      post.reposts = post.reposts.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.reposts.push(req.user._id);
      await createNotification(post.author._id, req.user._id, 'repost', post._id);
    }

    await post.save();
    await post.populate('author', 'name username bio');
    await post.populate('comments.author', 'name username');

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.commentPost = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Comment text is required.' });
    }

    if (text.length > 280) {
      return res.status(400).json({ error: 'Comment must be 280 characters or less.' });
    }

    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    post.comments.push({
      author: req.user._id,
      text: text.trim()
    });

    await post.save();
    await createNotification(post.author._id, req.user._id, 'comment', post._id);
    await post.populate('author', 'name username bio');
    await post.populate('comments.author', 'name username');

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};