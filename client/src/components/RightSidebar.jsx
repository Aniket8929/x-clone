import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export default function RightSidebar() {
  const { token } = useAuth();
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [trendingUsers, setTrendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;

      try {
        const [suggestedRes, trendingRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/users/suggested/users`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${API_BASE_URL}/api/explore/trending/users`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (suggestedRes.ok) setSuggestedUsers(await suggestedRes.json());
        if (trendingRes.ok) setTrendingUsers(await trendingRes.json());
      } catch (err) {
        console.error('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const trendingTopics = [
    { tag: '#Technology', posts: '125K posts' },
    { tag: '#Sports', posts: '89K posts' },
    { tag: '#Entertainment', posts: '234K posts' },
    { tag: '#Business', posts: '67K posts' },
    { tag: '#Science', posts: '45K posts' }
  ];

  const displayUsers = suggestedUsers.length > 0 ? suggestedUsers : trendingUsers;

  return (
    <div className="w-80 sticky top-0 h-screen overflow-y-auto border-l border-[#2f3336] p-4 hidden xl:block">
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse flex items-center gap-3 p-3">
              <div className="w-12 h-12 rounded-full bg-[#16181c]" />
              <div className="flex-1">
                <div className="h-4 bg-[#16181c] rounded w-24 mb-2" />
                <div className="h-3 bg-[#16181c] rounded w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {suggestedUsers.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white mb-4">Who to follow</h2>
              <div className="space-y-3">
                {suggestedUsers.slice(0, 5).map(user => (
                  <Link
                    key={user._id}
                    to={`/profile/${user.username}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#16181c] transition-colors border border-transparent hover:border-[#2f3336]"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1DA1F2] to-[#0d5fa3] flex items-center justify-center text-white font-bold">
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white truncate">{user.name}</p>
                      <p className="text-[#71767b] text-sm truncate">@{user.username}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {trendingUsers.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white mb-4">Trending Users</h2>
              <div className="space-y-3">
                {trendingUsers.slice(0, 3).map(user => (
                  <Link
                    key={user._id}
                    to={`/profile/${user.username}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#16181c] transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#1DA1F2] flex items-center justify-center text-white font-bold">
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white text-sm truncate">{user.name}</p>
                      <p className="text-[#71767b] text-xs truncate">@{user.username}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-white text-sm font-bold">{user.followers?.length || 0}</p>
                      <p className="text-[#71767b] text-xs">followers</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div>
        <h2 className="text-lg font-bold text-white mb-4">Trending</h2>
        <div className="space-y-1">
          {trendingTopics.map(topic => (
            <Link
              key={topic.tag}
              to={`/explore?search=${topic.tag.replace('#', '')}`}
              className="block p-3 rounded-xl hover:bg-[#16181c] transition-colors"
            >
              <p className="font-bold text-white">{topic.tag}</p>
              <p className="text-[#71767b] text-sm">{topic.posts}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 text-xs text-[#71767b]">
        <div className="flex flex-wrap gap-2">
          <span className="hover:underline cursor-pointer">Terms of Service</span>
          <span className="hover:underline cursor-pointer">Privacy Policy</span>
          <span className="hover:underline cursor-pointer">Cookie Policy</span>
          <span className="hover:underline cursor-pointer">Accessibility</span>
          <span className="hover:underline cursor-pointer">Ads info</span>
        </div>
        <p className="mt-2">© 2026 X Corp.</p>
      </div>
    </div>
  );
}