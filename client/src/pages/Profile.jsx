import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, ArrowLeft, Grid, MessageCircle, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import PostCard from '../components/PostCard';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export default function Profile() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, token, updateUser } = useAuth();

  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [profileLoading, setProfileLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [stats, setStats] = useState({ postsCount: 0, followersCount: 0, followingCount: 0 });
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', username: '', bio: '' });
  const [activeTab, setActiveTab] = useState('posts');

  const isOwnProfile = !username || username === currentUser?.username;

  useEffect(() => {
    if (!token) return;
    setProfileLoading(true);

    if (!username) {
      setProfileUser(currentUser);
      setIsFollowing(false);
      setProfileLoading(false);
      return;
    }

    const fetchUserProfile = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/users/username/${username}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.ok) {
          const userData = await res.json();
          setProfileUser(userData);
          setIsFollowing(userData.followers?.includes(currentUser._id));

          const statsRes = await fetch(`${API_BASE_URL}/api/users/${userData._id}/stats`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (statsRes.ok) {
            const statsData = await statsRes.json();
            setStats({
              postsCount: statsData.postsCount || 0,
              followersCount: statsData.followersCount || 0,
              followingCount: statsData.followingCount || 0
            });
          }
        } else {
          navigate('/');
        }
      } catch (err) {
        console.error('Failed to fetch profile');
      } finally {
        setProfileLoading(false);
      }
    };

    fetchUserProfile();
  }, [username, token, currentUser, navigate]);

  useEffect(() => {
    if (!profileUser) return;
    setPostsLoading(true);

    const fetchPosts = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/posts/user/${profileUser._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
       const data =  await res.json()
        if (res.ok) setPosts(data);
      } catch (err) {
        console.error('Failed to fetch posts');
      } finally {
        setPostsLoading(false);
      }
    };

    fetchPosts();
  }, [profileUser, token]);

  const handleFollow = async () => {
    if (!profileUser) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/users/${profileUser._id}/follow`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const updatedUser = await res.json();
        setProfileUser(updatedUser);
        setIsFollowing(updatedUser.followers.includes(currentUser._id));
        setStats(prev => ({
          ...prev,
          followersCount: updatedUser.followers.length
        }));
      }
    } catch (err) {
      console.error('Failed to follow/unfollow');
    }
  };

  const handleEditProfile = () => {
    setEditForm({
      name: profileUser.name,
      username: profileUser.username,
      bio: profileUser.bio || ''
    });
    setEditing(true);
  };

  const handleSaveProfile = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });

      if (res.ok) {
        const updatedUser = await res.json();
        setProfileUser(updatedUser);
        updateUser(updatedUser);
        setEditing(false);
      }
    } catch (err) {
      console.error('Failed to update profile');
    }
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setEditForm({ name: profileUser.name, username: profileUser.username, bio: profileUser.bio || '' });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  if (profileLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-[#1DA1F2] border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!profileUser) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <p className="text-white text-lg">User not found</p>
          <button
            onClick={() => navigate('/')}
            className="text-[#1DA1F2] hover:underline"
          >
            Go back home
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <header className="sticky top-0 bg-black/80 backdrop-blur-md z-10 border-b border-[#2f3336] p-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">{profileUser.name}</h1>
            <p className="text-[#71767b] text-sm">{stats.postsCount} posts</p>
          </div>
        </div>
      </header>

      <div className="relative">
        <div className="h-48 bg-gradient-to-r from-[#1DA1F2] to-[#0d8bd9]" />
        <div className="absolute -bottom-20 left-4">
          <div className="w-36 h-36 rounded-full bg-black border-4 border-black flex items-center justify-center text-white text-5xl font-bold shadow-lg">
            {profileUser.name?.[0]?.toUpperCase() || 'U'}
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-end mt-6">
          {isOwnProfile ? (
            <button
              onClick={handleEditProfile}
              className="border border-[#536471] text-white px-6 py-2 rounded-full font-bold hover:bg-white/10 transition-colors"
            >
              Edit profile
            </button>
          ) : (
            <button
              onClick={handleFollow}
              className={`${isFollowing ? 'border border-[#536471] text-white hover:border-red-500 hover:text-red-500' : 'bg-white text-black hover:bg-gray-200'} px-6 py-2 rounded-full font-bold transition-colors`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        <div className="mt-2">
          <h2 className="text-2xl font-bold text-white">{profileUser.name}</h2>
          <p className="text-[#71767b]">@{profileUser.username}</p>
        </div>

        {editing ? (
          <div className="mt-6 space-y-4 bg-[#16181c] p-4 rounded-xl border border-[#2f3336]">
            <div>
              <label className="text-[#71767b] text-sm mb-1 block">Name</label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full bg-[#0d1117] border border-[#2f3336] rounded-lg px-4 py-3 text-white focus:border-[#1DA1F2] focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-[#71767b] text-sm mb-1 block">Username</label>
              <input
                type="text"
                value={editForm.username}
                onChange={(e) => setEditForm({ ...editForm, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                className="w-full bg-[#0d1117] border border-[#2f3336] rounded-lg px-4 py-3 text-white focus:border-[#1DA1F2] focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-[#71767b] text-sm mb-1 block">Bio</label>
              <textarea
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                maxLength={160}
                rows={3}
                className="w-full bg-[#0d1117] border border-[#2f3336] rounded-lg px-4 py-3 text-white focus:border-[#1DA1F2] focus:outline-none transition-colors resize-none"
              />
              <p className="text-[#71767b] text-xs mt-1 text-right">{editForm.bio.length}/160</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSaveProfile}
                className="bg-[#1DA1F2] hover:bg-[#1a91da] text-white px-6 py-2 rounded-full font-bold transition-colors"
              >
                Save changes
              </button>
              <button
                onClick={handleCancelEdit}
                className="border border-[#536471] text-white px-6 py-2 rounded-full font-bold hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            {profileUser.bio && (
              <p className="text-white mt-4 whitespace-pre-wrap">{profileUser.bio}</p>
            )}

            <div className="flex items-center gap-6 mt-4 text-[#71767b]">
              <span>
                <strong className="text-white font-bold">{stats.followingCount}</strong> Following
              </span>
              <span>
                <strong className="text-white font-bold">{stats.followersCount}</strong> Followers
              </span>
            </div>

            <div className="flex items-center gap-2 mt-3 text-[#71767b] text-sm">
              <Calendar className="w-4 h-4" />
              <span>Joined {formatDate(profileUser.createdAt)}</span>
            </div>
          </>
        )}
      </div>

      <div className="border-t border-[#2f3336]">
        <div className="flex border-b border-[#2f3336]">
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex-1 py-4 flex items-center justify-center gap-2 text-sm font-medium transition-colors relative ${
              activeTab === 'posts' ? 'text-white' : 'text-[#71767b] hover:text-white hover:bg-[#16181c]'
            }`}
          >
            <Grid className="w-4 h-4" />
            Posts
            {activeTab === 'posts' && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#1DA1F2]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('replies')}
            className={`flex-1 py-4 flex items-center justify-center gap-2 text-sm font-medium transition-colors relative ${
              activeTab === 'replies' ? 'text-white' : 'text-[#71767b] hover:text-white hover:bg-[#16181c]'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            Replies
            {activeTab === 'replies' && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#1DA1F2]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('likes')}
            className={`flex-1 py-4 flex items-center justify-center gap-2 text-sm font-medium transition-colors relative ${
              activeTab === 'likes' ? 'text-white' : 'text-[#71767b] hover:text-white hover:bg-[#16181c]'
            }`}
          >
            <Heart className="w-4 h-4" />
            Likes
            {activeTab === 'likes' && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#1DA1F2]" />
            )}
          </button>
        </div>

        {postsLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="w-8 h-8 border-4 border-[#1DA1F2] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-white text-lg font-bold">
              {activeTab === 'posts' ? 'No posts yet' : activeTab === 'replies' ? 'No replies yet' : 'No likes yet'}
            </p>
            <p className="text-[#71767b] text-sm mt-2">
              {isOwnProfile ? 'Share your first post!' : `User hasn't posted anything yet`}
            </p>
          </div>
        ) : (
          <div>
            {posts.map(post => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}