import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';

// --- ไอคอนต่างๆ (เพิ่มเข้ามาใหม่) ---
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197m0 0A4 4 0 019 10.354M12 4.354V1" /></svg>;
const DriverIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const LocationIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const TimetableIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const MenuIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>;

const AdminHeader = ({ onToggleSidebar }) => (
  <header className="bg-white shadow-sm p-4 flex justify-between items-center text-gray-800 sticky top-0 z-10">
    <button onClick={onToggleSidebar} className="mr-4 p-2 rounded-md hover:bg-gray-100 lg:hidden text-gray-600">
      <MenuIcon />
    </button>
    <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
    <div>{/* Placeholder for right side icons */}</div>
  </header>
);

const AdminSidebar = ({ user, onLogout, isOpen, onClose }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const handleNav = (path) => { navigate(path); onClose(); };
  const sidebarClasses = `fixed inset-y-0 left-0 bg-gray-800 text-white w-64 p-6 z-30 sidebar lg:translate-x-0 ${isOpen ? 'sidebar-open' : 'sidebar-closed'} transition-transform`;

  const baseClasses = "flex items-center space-x-3 w-full text-left px-4 py-3 rounded-md font-semibold text-sm";
  const activeClasses = "bg-gray-900 text-white";
  const inactiveClasses = "text-gray-400 hover:bg-gray-700 hover:text-white";

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black opacity-50 z-20 lg:hidden" onClick={onClose}></div>}
      <aside className={sidebarClasses}>
        {/* ---[ 1. แก้ไข Font Size ให้ชื่ออยู่บรรทัดเดียวกัน ]--- */}
        <h1 className="text-xl font-bold text-white mb-10">UDRU Bus (Admin)</h1>
        <div className="text-center mb-10">
          <div className="w-24 h-24 mx-auto rounded-full bg-yellow-400 mb-4 flex items-center justify-center font-bold text-gray-800 text-2xl">A</div>
          <h2 className="font-bold text-lg">{user.username}</h2>
          <p className="text-sm text-gray-400">ผู้ดูแลระบบ</p>
        </div>
        
        {/* ---[ 2. แก้ไขเมนูทั้งหมด ]--- */}
        <nav className="flex flex-col space-y-2">
          <button onClick={() => handleNav('/admin/dashboard')} className={`${baseClasses} ${pathname === '/admin/dashboard' ? activeClasses : inactiveClasses}`}><HomeIcon /><span>ภาพรวม</span></button>
          <button onClick={() => handleNav('/admin/users')} className={`${baseClasses} ${pathname === '/admin/users' ? activeClasses : inactiveClasses}`}><UsersIcon /><span>จัดการผู้ใช้</span></button>
          <button onClick={() => handleNav('/admin/drivers')} className={`${baseClasses} ${pathname === '/admin/drivers' ? activeClasses : inactiveClasses}`}>
    <DriverIcon /><span>จัดการคนขับรถ</span>
</button>
          <button onClick={() => handleNav('/admin/locations')} className={`${baseClasses} ${pathname === '/admin/locations' ? activeClasses : inactiveClasses}`}>
    <LocationIcon /><span>จัดการสถานที่</span>
</button>
          <button onClick={() => handleNav('/admin/schedules')} className={`${baseClasses} ${pathname.startsWith('/admin/schedules') ? activeClasses : inactiveClasses}`}>
    <TimetableIcon /><span>จัดการตารางเวลา</span>
</button>
<button onClick={() => handleNav('/admin/routes')} className={`${baseClasses} ${pathname === '/admin/users' ? activeClasses : inactiveClasses}`}><UsersIcon /><span>จัดการเส้นทางเดินรถ</span></button>
<button onClick={() => handleNav('/admin/stops')} className={`${baseClasses} ${pathname === '/admin/users' ? activeClasses : inactiveClasses}`}><UsersIcon /><span>จัดการจุดจอดรถ</span></button>
        </nav>

        <div className="absolute bottom-0 left-0 w-full p-4">
          <button onClick={onLogout} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md">ออกจากระบบ</button>
        </div>
      </aside>
    </>
  );
};

function AdminLayout() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="relative min-h-screen bg-gray-100">
      <AdminSidebar user={user} onLogout={logout} isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 lg:ml-64">
        <AdminHeader onToggleSidebar={() => setSidebarOpen(!isSidebarOpen)} />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;