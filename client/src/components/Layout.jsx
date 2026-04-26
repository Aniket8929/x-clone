import Sidebar from './Sidebar';
import RightSidebar from './RightSidebar';

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-black">
      <Sidebar />
      <main className="flex-1  border-r border-[#2f3336] min-h-screen">
        {children}
      </main>
      <RightSidebar />
    </div>
  );
}