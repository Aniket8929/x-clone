import { Link, useLocation } from 'react-router-dom';
import { Home, Hash, Bell, Mail, User, MoreHorizontal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const location = useLocation();
  const { user: currentUser, logout } = useAuth();

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Hash, label: 'Explore', path: '/explore' },
    { icon: Bell, label: 'Notifications', path: '/notifications' },
    { icon: Mail, label: 'Messages', path: '/messages' },
    { icon: User, label: 'Profile', path: currentUser ? `/profile/${currentUser.username}` : '/profile' }
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path.startsWith('/profile')) {
      return location.pathname.startsWith('/profile');
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="sticky top-0 h-screen w-20 lg:w-64 flex flex-col border-r border-[#2f3336] px-2">
      <div className="flex justify-center lg:justify-start py-4">
        <Link to="/" className="p-2">
          <svg viewBox="0 0 24 24" className="w-8 h-8 fill-[#1DA1F2]">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        </Link>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.label}
            to={item.path}
            className={`flex items-center gap-4 px-4 py-3 rounded-full transition-colors ${
              isActive(item.path)
                ? 'bg-white/10 text-white'
                : 'text-[#e7e9ea] hover:bg-white/5'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="hidden lg:block text-xl">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-2">
        <button
          onClick={logout}
          className="flex items-center gap-4 px-4 py-3 rounded-full w-full text-[#e7e9ea] hover:bg-white/5 transition-colors"
        >
          <MoreHorizontal className="w-6 h-6" />
          <span className="hidden lg:block text-xl">Log out</span>
        </button>
      </div>
    </div>
  );
}