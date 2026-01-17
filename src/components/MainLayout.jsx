// src/components/MainLayout.jsx

import { useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';

// --- ไอคอนต่างๆ (เหมือนเดิม) ---
const MapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 16.382V5.618a1 1 0 00-1.447-.894L15 7m0 10l-6-3m6 3V7" /></svg>;
const BellIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
const MenuIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>;
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const TimetableIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;

const Header = ({ onToggleSidebar, user }) => (
    <header className="bg-white shadow-sm p-4 flex justify-between items-center text-gray-800 sticky top-0 z-10">
        <div className="flex items-center">
            <button onClick={onToggleSidebar} className="mr-4 p-2 rounded-md hover:bg-gray-100 lg:hidden text-gray-600">
                <MenuIcon />
            </button>
            <h1 className="text-xl font-bold text-gray-900 hidden sm:block">Dashboard</h1>
        </div>
        <div className="flex items-center space-x-4">
            <span className="text-gray-700 font-medium hidden md:block">สวัสดี, {user.full_name || user.username}</span>
            <button className="p-2 rounded-full hover:bg-gray-100 text-gray-600">
                <BellIcon />
            </button>
            <div className="w-8 h-8 bg-green-500 rounded-full text-white flex items-center justify-center font-bold text-sm">
                {(user.full_name || user.username).charAt(0).toUpperCase()}
            </div>
        </div>
    </header>
);

const Sidebar = ({ user, onLogout, isOpen, onClose }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const sidebarClasses = `fixed inset-y-0 left-0 bg-green-800 text-white w-64 p-6 z-30 sidebar lg:translate-x-0 ${isOpen ? 'sidebar-open' : 'sidebar-closed'} transition-transform duration-300 ease-in-out`;
  const handleNav = (path) => { navigate(path); onClose(); };

  const baseClasses = "flex items-center space-x-3 w-full text-left px-4 py-3 rounded-md font-semibold";
  const activeClasses = "bg-black bg-opacity-20";
  const inactiveClasses = "hover:bg-black hover:bg-opacity-20";

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black opacity-50 z-20 lg:hidden" onClick={onClose}></div>}
      <aside className={sidebarClasses}>
        <h1 className="text-2xl font-bold text-white mb-10 text-center">UDRU Bus Tracker</h1>
        
        {/* ---[ ส่วนที่แก้ไข Layout โปรไฟล์ ]--- */}
        <div className="text-center mb-10">
          <div className="w-24 h-24 mx-auto rounded-full bg-green-200 mb-4 flex items-center justify-center text-4xl font-bold text-green-800">
            {(user.full_name || user.username).charAt(0).toUpperCase()}
          </div>
          <h2 className="font-bold text-lg text-white truncate">{user.full_name || user.username}</h2>
          <p className="text-sm text-green-200">{user.username}</p>
          <p className="text-sm text-green-200 mt-1">{user.faculty || 'นักศึกษา'}</p>
        </div>

        <nav className="flex flex-col space-y-2">
          <button onClick={() => handleNav('/dashboard')} className={`${baseClasses} ${pathname === '/dashboard' ? activeClasses : inactiveClasses}`}>
            <HomeIcon /> <span>หน้าหลัก</span>
          </button>
          <button onClick={() => handleNav('/timetable')} className={`${baseClasses} ${pathname === '/timetable' ? activeClasses : inactiveClasses}`}>
            <TimetableIcon /> <span>ตารางเวลารถ</span>
          </button>
          <button onClick={() => handleNav('/map')} className={`${baseClasses} ${pathname === '/map' ? activeClasses : inactiveClasses}`}>
            <MapIcon /> <span>แผนที่เดินทาง</span>
          </button>
          <button onClick={() => handleNav('/routemapdriver')} className={`${baseClasses} ${pathname === '/routemapdriver' ? activeClasses : inactiveClasses}`}>
            <MapIcon /> <span>เส้นทางการเดินรถ</span>
          </button>
        </nav>
        <div className="absolute bottom-0 left-0 w-full p-4">
          <button onClick={onLogout} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
            ออกจากระบบ
          </button>
        </div>
      </aside>
    </>
  );
};


function MainLayout() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="relative min-h-screen bg-gray-100">
      <Sidebar
        user={user}
        onLogout={logout}
        isOpen={isSidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 lg:ml-64 transition-all duration-300 ease-in-out">
        <Header onToggleSidebar={() => setSidebarOpen(!isSidebarOpen)} user={user} />
        <main>
          <Outlet /> 
        </main>
      </div>
    </div>
  );
}

export default MainLayout;