// src/pages/AdminDashboardPage.jsx

import { formatDistanceToNow } from 'date-fns';
import { th } from 'date-fns/locale';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FacultyChart from '../components/FacultyChart.jsx';
import { useAuth } from '../context/AuthContext';

const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.122-1.28-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.122-1.28.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
const DriverIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const BusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2h8a1 1 0 001-1z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2h8a1 1 0 001-1zM21 16h-2v-4h2v4zM3 11h18" /></svg>;
const LocationIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;

function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalUsers: 0, totalDrivers: 0, totalBuses: 0, totalLocations: 0 });
  const [recentActivities, setRecentActivities] = useState([]);
  const [facultyData, setFacultyData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const [statsRes, facultyRes] = await Promise.all([
          fetch('http://localhost:3001/api/admin/dashboard-stats', { headers: { 'x-user-id': user.id } }),
          fetch('http://localhost:3001/api/admin/faculty-stats', { headers: { 'x-user-id': user.id } })
        ]);
        if (!statsRes.ok || !facultyRes.ok) throw new Error('Failed to fetch dashboard data');
        const statsData = await statsRes.json();
        const facultyChartData = await facultyRes.json();
        setStats(statsData.stats);
        setRecentActivities(statsData.recentActivities);
        setFacultyData(facultyChartData);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (user?.id) {
      fetchDashboardData();
    }
  }, [user]);

  return (
    <main className="p-4 md:p-8 bg-gray-100 min-h-screen">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">ภาพรวมระบบ (System Overview)</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4"><div className="bg-blue-100 p-3 rounded-full"><UsersIcon/></div><div><h3 className="text-gray-500 font-semibold">ผู้ใช้งานทั้งหมด</h3><p className="text-3xl font-bold text-gray-800">{isLoading ? '...' : stats.totalUsers}</p></div></div>
        <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4"><div className="bg-orange-100 p-3 rounded-full"><DriverIcon/></div><div><h3 className="text-gray-500 font-semibold">คนขับรถทั้งหมด</h3><p className="text-3xl font-bold text-gray-800">{isLoading ? '...' : stats.totalDrivers}</p></div></div>
        <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4"><div className="bg-green-100 p-3 rounded-full"><BusIcon/></div><div><h3 className="text-gray-500 font-semibold">รถทั้งหมด</h3><p className="text-3xl font-bold text-gray-800">{isLoading ? '...' : stats.totalBuses}</p></div></div>
        <div className="bg-white p-6 rounded-xl shadow-md flex items-center space-x-4"><div className="bg-purple-100 p-3 rounded-full"><LocationIcon/></div><div><h3 className="text-gray-500 font-semibold">สถานที่ทั้งหมด</h3><p className="text-3xl font-bold text-gray-800">{isLoading ? '...' : stats.totalLocations}</p></div></div>
      </div>
      
      {/* --- ส่วนที่ 1: เพิ่ม lg:items-start เพื่อไม่ให้กล่องยืดตามกัน --- */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-8 lg:items-start">
        <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-md">
           {/* --- ส่วนที่ 2: ลบความสูงคงที่ (h-72) และกำหนดความสูงขั้นต่ำแทน --- */}
           <div className="relative" style={{ minHeight: `${facultyData.length * 40 + 80}px` }}>
             {isLoading ? <p>Loading chart...</p> : <FacultyChart chartData={facultyData} />}
           </div>
        </div>
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-bold text-gray-800 mb-4">กิจกรรมล่าสุด</h3>
          {isLoading ? <p>Loading...</p> : (
            <ul className="space-y-4">
              {recentActivities.map((activity) => (
                <li key={activity.id} className="border-b pb-3">
                  <button onClick={() => navigate('/admin/users')} className="w-full text-left hover:bg-gray-50 p-1 rounded">
                    <div className="flex justify-between items-center text-sm"><p className="font-bold text-gray-800">{activity.username}</p><p className="text-gray-400">{formatDistanceToNow(new Date(activity.created_at), { addSuffix: true, locale: th })}</p></div>
                    <p className="text-gray-500">{activity.action}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-bold text-gray-800 mb-4">เมนูการจัดการหลัก</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button onClick={() => navigate('/admin/users')} className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg text-left font-semibold text-gray-700">จัดการผู้ใช้งาน</button>
            <button onClick={() => navigate('/admin/drivers')} className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg text-left font-semibold text-gray-700">จัดการคนขับ</button>
            <button onClick={() => navigate('/admin/schedules')} className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg text-left font-semibold text-gray-700">จัดการตารางเวลา</button>
            <button onClick={() => navigate('/admin/locations')} className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg text-left font-semibold text-gray-700">จัดการสถานที่/จุดจอด</button>
          </div>
      </div>
    </main>
  );
};

export default AdminDashboardPage;