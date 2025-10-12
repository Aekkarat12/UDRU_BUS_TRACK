import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx'; // <-- FIX: Added .jsx extension

function DriverDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Explicitly define handler functions for clarity
  const handleStartTrip = () => {
    navigate('/map');
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-md p-8 text-center bg-white rounded-lg shadow-xl">
        <h1 className="text-3xl font-bold text-gray-800">
          สวัสดี, {user.username}!
        </h1>
        <p className="mt-2 text-gray-600">
          คุณได้เข้าสู่ระบบในฐานะพนักงานขับรถ
        </p>

        <div className="mt-8 space-y-4">
          <button
            onClick={handleStartTrip}
            className="w-full p-6 text-left transition duration-300 bg-green-500 text-white rounded-lg shadow-md hover:bg-green-600"
          >
            <h2 className="text-xl font-semibold text-center">เริ่มรอบรถ</h2>
            <p className="mt-1 text-center text-green-100">
              กดเพื่อเริ่มแชร์ตำแหน่งของคุณ
            </p>
          </button>
          
          <Link
            to="/map"
            className="block w-full p-4 text-left transition duration-300 bg-gray-200 rounded-lg shadow-sm hover:bg-gray-300"
          >
            <p className="font-semibold text-center text-gray-700">
              ดูแผนที่ (มุมมองผู้ใช้)
            </p>
          </Link>
        </div>

        <div className="mt-8 border-t pt-6">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 font-medium text-white bg-red-500 rounded-md hover:bg-red-600"
          >
            ออกจากระบบ
          </button>
        </div>
      </div>
    </div>
  );
}

export default DriverDashboardPage;

