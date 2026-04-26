import { useState, useEffect } from 'react';
import { Search, TrendingUp, Users, X } from 'lucide-react';
import Layout from '../components/Layout';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export default function Explore() {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [trendingUsers, setTrendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('for-you');

  const fetchExplore = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/explore`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setPosts(await res.json());
    } catch (err) {
      console.error('Failed to fetch explore posts');
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendingUsers = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/explore/trending/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setTrendingUsers(await res.json());
    } catch (err) {
      console.error('Failed to fetch trending users');
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchExplore();
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/explore/search?q=${encodeURIComponent(searchQuery)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setPosts(await res.json());
    } catch (err) {
      console.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExplore();
    fetchTrendingUsers();
  }, [token]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) handleSearch();
      else fetchExplore();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, token]);

  const clearSearch = () => {
    setSearchQuery('');
    fetchExplore();
  };

  return (
    <Layout>
      <header className="sticky top-0 bg-black/80 backdrop-blur-md z-10 border-b border-[#2f3336]">
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#71767b]" />
            <input
              type="text"
              placeholder="Search posts, people, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#16181c] border border-[#2f3336] rounded-full pl-12 pr-12 py-3 text-white placeholder-[#536471] focus:border-[#1DA1F2] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#71767b] hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex border-b border-[#2f3336]">
          <button
            onClick={() => setActiveTab('for-you')}
            className={`flex-1 py-4 text-sm font-medium transition-colors relative ${
              activeTab === 'for-you' ? 'text-white' : 'text-[#71767b] hover:text-white hover:bg-[#16181c]'
            }`}
          >
            For You
            {activeTab === 'for-you' && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-[#1DA1F2] rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('trending')}
            className={`flex-1 py-4 text-sm font-medium transition-colors relative ${
              activeTab === 'trending' ? 'text-white' : 'text-[#71767b] hover:text-white hover:bg-[#16181c]'
            }`}
          >
            Trending
            {activeTab === 'trending' && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-[#1DA1F2] rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('people')}
            className={`flex-1 py-4 text-sm font-medium transition-colors relative ${
              activeTab === 'people' ? 'text-white' : 'text-[#71767b] hover:text-white hover:bg-[#16181c]'
            }`}
          >
            People
            {activeTab === 'people' && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-[#1DA1F2] rounded-full" />
            )}
          </button>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-10 h-10 border-4 border-[#1DA1F2] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : activeTab === 'people' ? (
        <div className="p-4">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" /> Trending Users
          </h2>
          {trendingUsers.length === 0 ? (
            <p className="text-[#71767b] text-center py-8">No trending users found</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {trendingUsers.map(user => (
                <Link
                  key={user._id}
                  to={`/profile/${user.username}`}
                  className="flex items-center gap-4 p-4 bg-[#16181c] rounded-xl hover:bg-[#1a1d21] transition-colors border border-[#2f3336]"
                >
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1DA1F2] to-[#0d5fa3] flex items-center justify-center text-white text-xl font-bold">
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white truncate">{user.name}</p>
                    <p className="text-[#71767b] text-sm truncate">@{user.username}</p>
                    {user.bio && <p className="text-[#71767b] text-sm mt-1 truncate">{user.bio}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">{user.followers?.length || 0}</p>
                    <p className="text-[#71767b] text-xs">followers</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === 'trending' ? (
        <div className="p-4">
          <div className="bg-[#16181c] rounded-xl p-4 mb-4 border border-[#2f3336]">
            <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#1DA1F2]" /> Trending Now
            </h2>
            <div className="space-y-3">
              {[
                { tag: '#Technology', posts: '125K', trend: '+12%' },
                { tag: '#Sports', posts: '89K', trend: '+8%' },
                { tag: '#Entertainment', posts: '234K', trend: '+5%' },
                { tag: '#Business', posts: '67K', trend: '+3%' },
                { tag: '#Science', posts: '45K', trend: '+15%' }
              ].map((topic, i) => (
                <div
                  key={i}
                  onClick={() => setSearchQuery(topic.tag.replace('#', ''))}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-[#1a1d21] cursor-pointer transition-colors"
                >
                  <div>
                    <p className="font-bold text-white">{topic.tag}</p>
                    <p className="text-[#71767b] text-sm">{topic.posts} posts</p>
                  </div>
                  <span className="text-green-500 text-sm font-medium">{topic.trend}</span>
                </div>
              ))}
            </div>
          </div>
          <h2 className="text-lg font-bold text-white mb-4">Popular Posts</h2>
          {posts.slice(0, 5).map(post => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      ) : (
        <>
          {searchQuery && (
            <div className="p-4 border-b border-[#2f3336]">
              <p className="text-[#71767b]">
                Showing results for <span className="text-white font-bold">"{searchQuery}"</span>
              </p>
            </div>
          )}
          {posts.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#16181c] flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-[#71767b]" />
              </div>
              <p className="text-white text-lg font-bold">
                {searchQuery ? 'No posts found' : 'No posts to explore'}
              </p>
              <p className="text-[#71767b] text-sm mt-2">
                {searchQuery ? 'Try different keywords' : 'Check back later for new content'}
              </p>
            </div>
          ) : (
            posts.map(post => (
              <PostCard key={post._id} post={post} />
            ))
          )}
        </>
      )}
    </Layout>
  );
}