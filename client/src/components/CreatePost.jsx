import { useState } from 'react';
import { usePosts } from '../context/PostContext';

export default function CreatePost() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const { createPost } = usePosts();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || loading) return;

    setLoading(true);
    const result = await createPost(text);
    setLoading(false);

    if (result.success) {
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-b border-[#2f3336] p-4">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-full bg-[#1DA1F2] flex items-center justify-center text-white font-bold flex-shrink-0">
          P
        </div>
        <div className="flex-1">
          <textarea
            placeholder="What is happening?!"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={280}
            rows={3}
            className="w-full bg-transparent text-white text-xl placeholder-[#536471] focus:outline-none resize-none"
          />
          <div className="flex items-center justify-between border-t border-[#2f3336] pt-3 mt-3">
            <div className="flex items-center gap-2 text-[#1DA1F2]">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                <path d="M3 5.5C3 4.119 4.119 3 5.5 3h13C19.881 3 21 4.119 21 5.5v13c0 1.381-1.119 2.5-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-13ZM5.5 5a.5.5 0 0 0-.5.5v13a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5v-13a.5.5 0 0 0-.5-.5h-13ZM12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-7 4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-1Zm7-3a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4Z"/>
              </svg>
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                <path d="M6 8a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H6ZM4 9a1 1 0 0 0 0 2h16a1 1 0 0 0 0-2H4Zm0 4a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2H4Z"/>
              </svg>
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                <path d="M6 5a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v9a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-9h2a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H6Zm6 4v2h6V9H6Zm-3 9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-1Zm0-4a1 1 0 0 0 0 2h4a1 1 0 0 0 0-2h-4Z"/>
              </svg>
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2Zm0 3a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm0 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z"/>
              </svg>
            </div>
            <button
              type="submit"
              disabled={!text.trim() || loading}
              className="bg-[#1DA1F2] hover:bg-[#1a91da] disabled:bg-[#1DA1F2]/50 text-white font-bold px-4 py-2 rounded-full transition-colors"
            >
              {loading ? 'Posting...' : 'Post'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}