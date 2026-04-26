import { useState, useEffect } from 'react';
import { Mail } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../context/PostContext';
import PostCard from '../components/PostCard';

export default function Messages() {
  const { user, token } = useAuth();
  const { posts, loading } = usePosts();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const fetchConversations = async () => {
      if (!token) return;

      const userPosts = posts.filter(p => p.author._id !== user._id);
      const uniqueUsers = [];
      const seen = new Set();

      userPosts.forEach(post => {
        if (!seen.has(post.author._id)) {
          seen.add(post.author._id);
          uniqueUsers.push(post.author);
        }
      });

      setConversations(uniqueUsers);
    };

    fetchConversations();
  }, [token, posts, user]);

  const handleSelectConversation = (conversationUser) => {
    setSelectedConversation(conversationUser);
    const userMessages = posts
      .filter(p => p.author._id === conversationUser._id)
      .slice(0, 5)
      .map(p => ({
        text: p.text,
        sender: 'them',
        time: p.createdAt
      }));
    setMessages(userMessages);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !selectedConversation) return;

    const newMessage = {
      text: message,
      sender: 'me',
      time: new Date().toISOString()
    };

    setMessages([...messages, newMessage]);
    setMessage('');
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = (now - date) / 1000;

    if (diff < 60) return `${Math.floor(diff)}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

  return (
    <Layout>
      <header className="sticky top-0 bg-black/80 backdrop-blur-md z-10 border-b border-[#2f3336] p-4">
        <h1 className="text-xl font-bold text-white">Messages</h1>
      </header>

      {loading ? (
        <div className="flex items-center justify-center p-8">
          <div className="w-8 h-8 border-4 border-[#1DA1F2] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : conversations.length === 0 ? (
        <div className="p-8 text-center">
          <Mail className="w-12 h-12 text-[#71767b] mx-auto mb-4" />
          <p className="text-[#71767b] text-lg">No messages yet</p>
          <p className="text-[#71767b] text-sm mt-2">Follow users to start conversations.</p>
        </div>
      ) : !selectedConversation ? (
        <div className="divide-y divide-[#2f3336]">
          {conversations.map(conversation => (
            <button
              key={conversation._id}
              onClick={() => handleSelectConversation(conversation)}
              className="w-full p-4 hover:bg-[#080808] transition-colors text-left"
            >
              <div className="flex gap-3">
                <div className="w-12 h-12 rounded-full bg-[#1DA1F2] flex items-center justify-center text-white font-bold flex-shrink-0">
                  {conversation.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-white">{conversation.name}</p>
                  </div>
                  <p className="text-[#71767b] text-sm truncate">@{conversation.username}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col h-[calc(100vh-130px)]">
          <div className="border-b border-[#2f3336] p-4 flex items-center gap-3">
            <button
              onClick={() => setSelectedConversation(null)}
              className="text-white hover:bg-white/10 p-2 rounded-full"
            >
              ←
            </button>
            <div className="w-10 h-10 rounded-full bg-[#1DA1F2] flex items-center justify-center text-white font-bold">
              {selectedConversation.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <p className="font-bold text-white">{selectedConversation.name}</p>
              <p className="text-[#71767b] text-sm">@{selectedConversation.username}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-2 rounded-lg ${
                    msg.sender === 'me'
                      ? 'bg-[#1DA1F2] text-white'
                      : 'bg-[#16181c] text-white'
                  }`}
                >
                  <p>{msg.text}</p>
                  <p className="text-xs opacity-70 mt-1">{formatTime(msg.time)}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendMessage} className="border-t border-[#2f3336] p-4">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Start a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="flex-1 bg-[#16181c] border border-[#2f3336] rounded-full px-4 py-2 text-white placeholder-[#536471] focus:border-[#1DA1F2] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!message.trim()}
                className="bg-[#1DA1F2] hover:bg-[#1a91da] text-white px-4 py-2 rounded-full font-bold disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
}