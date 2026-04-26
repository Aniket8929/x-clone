import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Repeat2, MessageCircle, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../context/PostContext';

export default function PostCard({ post }) {
  const { user } = useAuth();
  const { likePost, repost, deletePost, commentPost } = usePosts();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const userId = user?._id;
  const isLiked = post.likes.some(id => (id._id ? id._id.toString() : id.toString()) === userId?.toString());
  const isReposted = post.reposts.some(id => (id._id ? id._id.toString() : id.toString()) === userId?.toString());
  const isOwner = post.author._id === userId;

  const handleLike = () => {
    likePost(post._id);
  };

  const handleRepost = () => {
    repost(post._id);
  };

  const handleDelete = () => {
    if (window.confirm('Delete this post?')) {
      deletePost(post._id);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await commentPost(post._id, commentText);
    setCommentText('');
  };

  return (
    <div className="border-b border-[#2f3336] p-4 hover:bg-[#080808] transition-colors">
      <div className="flex gap-3">
        <Link to={`/profile/${post.author.username}`}>
          <div className="w-10 h-10 rounded-full bg-[#1DA1F2] flex items-center justify-center text-white font-bold">
            {post.author.name?.[0]?.toUpperCase() || 'U'}
          </div>
        </Link>

        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Link to={`/profile/${post.author.username}`} className="font-bold text-white hover:underline">
              {post.author.name}
            </Link>
            <span className="text-[#71767b]">@{post.author.username}</span>
            <span className="text-[#71767b]">·</span>
            <span className="text-[#71767b]">{formatTime(post.createdAt)}</span>
          </div>

          <p className="text-white mt-1 whitespace-pre-wrap break-words">{post.text}</p>

          <div className="flex items-center gap-1 mt-3 -ml-2">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 px-3 py-2 rounded-full transition-colors ${
                isLiked ? 'text-red-500' : 'text-[#71767b] hover:text-red-500 hover:bg-red-500/10'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              <span className="text-sm">{post.likes.length}</span>
            </button>

            <button
              onClick={handleRepost}
              className={`flex items-center gap-1 px-3 py-2 rounded-full transition-colors ${
                isReposted ? 'text-green-500' : 'text-[#71767b] hover:text-green-500 hover:bg-green-500/10'
              }`}
            >
              <Repeat2 className={`w-5 h-5 ${isReposted ? 'fill-current' : ''}`} />
              <span className="text-sm">{post.reposts.length}</span>
            </button>

            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-1 px-3 py-2 rounded-full text-[#71767b] hover:text-blue-500 hover:bg-blue-500/10 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm">{post.comments.length}</span>
            </button>

            {isOwner && (
              <button
                onClick={handleDelete}
                className="flex items-center gap-1 px-3 py-2 rounded-full text-[#71767b] hover:text-red-500 hover:bg-red-500/10 transition-colors ml-auto"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>

          {showComments && (
            <div className="mt-4 space-y-3">
              <form onSubmit={handleComment} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  maxLength={280}
                  className="flex-1 bg-[#16181c] border border-[#2f3336] rounded-lg px-4 py-2 text-white placeholder-[#536471] focus:border-[#1DA1F2] focus:outline-none text-sm"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="bg-[#1DA1F2] hover:bg-[#1a91da] text-white px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-50"
                >
                  Reply
                </button>
              </form>

              {post.comments.map((comment, index) => (
                <div key={index} className="flex gap-2 bg-[#16181c] rounded-lg p-3">
                  <div className="w-8 h-8 rounded-full bg-[#1DA1F2] flex items-center justify-center text-white text-sm font-bold">
                    {comment.author?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{comment.author?.name || 'Unknown'}</span>
                      <span className="text-[#71767b] text-sm">@{comment.author?.username || 'unknown'}</span>
                    </div>
                    <p className="text-white text-sm">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = (now - date) / 1000;

  if (diff < 60) return `${Math.floor(diff)}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}