import { useState, useEffect } from 'react';
import { Bell, Heart, Repeat2, MessageCircle, UserPlus, Check, CheckCheck } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export default function Notifications() {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!token) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/notifications`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) setNotifications(await res.json());
      } catch (err) {
        console.error('Failed to fetch notifications');
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [token]);

  const markAllRead = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/notifications/read/all`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all as read');
    }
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

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like': return <Heart className="w-5 h-5 text-red-500 fill-red-500" />;
      case 'repost': return <Repeat2 className="w-5 h-5 text-green-500 fill-green-500" />;
      case 'comment': return <MessageCircle className="w-5 h-5 text-blue-500 fill-blue-500" />;
      case 'follow': return <UserPlus className="w-5 h-5 text-[#1DA1F2] fill-[#1DA1F2]" />;
      default: return <Bell className="w-5 h-5 text-[#71767b]" />;
    }
  };

  const getNotificationText = (type) => {
    switch (type) {
      case 'like': return 'liked your post';
      case 'repost': return 'reposted your post';
      case 'comment': return 'commented on your post';
      case 'follow': return 'started following you';
      default: return 'interacted with you';
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'all') return true;
    if (filter === 'mentions') return n.type === 'comment';
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Layout>
      <header className="sticky top-0 bg-black/80 backdrop-blur-md z-10 border-b border-[#2f3336]">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-xl font-bold text-white">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-[#71767b] text-sm">{unreadCount} unread</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-2 px-4 py-2 text-[#1DA1F2] hover:bg-[#1DA1F2]/10 rounded-full transition-colors"
            >
              <CheckCheck className="w-4 h-4" />
              <span className="text-sm">Mark all read</span>
            </button>
          )}
        </div>

        <div className="flex border-b border-[#2f3336]">
          {['all', 'mentions'].map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`flex-1 py-4 text-sm font-medium transition-colors capitalize ${
                filter === tab ? 'text-white' : 'text-[#71767b] hover:text-white hover:bg-[#16181c]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-10 h-10 border-4 border-[#1DA1F2] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-[#16181c] flex items-center justify-center mx-auto mb-4">
            <Bell className="w-10 h-10 text-[#71767b]" />
          </div>
          <p className="text-white text-xl font-bold">No notifications yet</p>
          <p className="text-[#71767b] text-sm mt-2">
            When someone interacts with your posts or follows you, you'll see it here.
          </p>
        </div>
      ) : (
        <div>
          {filteredNotifications.map(notif => (
            <Link
              key={notif._id}
              to={notif.post ? `/post/${notif.post._id}` : `/profile/${notif.fromUser?.username}`}
              className={`block p-4 hover:bg-[#080808] transition-colors border-b border-[#2f3336] ${
                !notif.read ? 'bg-[#16181c]/50' : ''
              }`}
            >
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-full bg-[#16181c] flex items-center justify-center flex-shrink-0">
                  {getNotificationIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#1DA1F2] flex items-center justify-center text-white text-sm font-bold">
                      {notif.fromUser?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="text-white">
                        <span className="font-bold">{notif.fromUser?.name}</span>
                        {' '}
                        <span className="text-[#71767b]">@{notif.fromUser?.username}</span>
                        {' '}
                        {getNotificationText(notif.type)}
                      </p>
                      {notif.post && (
                        <p className="text-[#71767b] text-sm mt-1 truncate">
                          "{notif.post.text}"
                        </p>
                      )}
                    </div>
                    {!notif.read && (
                      <div className="w-2 h-2 rounded-full bg-[#1DA1F2] flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-[#71767b] text-xs mt-2">{formatTime(notif.createdAt)}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
}