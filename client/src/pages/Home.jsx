import { useEffect, useState } from 'react';
import { usePosts } from '../context/PostContext';
import Layout from '../components/Layout';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

export default function Home() {
  const { posts, loading, error, fetchFeed } = usePosts();
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchFeed();
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(k => k + 1);
  };

  return (
    <Layout>
      <header className="sticky top-0 bg-black/80 backdrop-blur-md z-10 border-b border-[#2f3336] p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Home</h1>
          <button
            onClick={handleRefresh}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
            title="Refresh"
          >
            <svg className={`w-5 h-5 text-white ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </header>

      <CreatePost />

      {error && (
        <div className="p-4 bg-red-500/10 border-b border-red-500/20">
          <p className="text-red-500 text-sm">{error}</p>
          <button
            onClick={handleRefresh}
            className="text-[#1DA1F2] text-sm hover:underline mt-1"
          >
            Try again
          </button>
        </div>
      )}

      {loading && posts.length === 0 ? (
        <div className="flex items-center justify-center p-8">
          <div className="w-8 h-8 border-4 border-[#1DA1F2] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : posts.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-white text-lg font-bold">No posts yet</p>
          <p className="text-[#71767b] text-sm mt-2">Follow some users or create your first post!</p>
        </div>
      ) : (
        <div>
          {posts.map(post => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </Layout>
  );
}