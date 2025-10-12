import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

// ไอคอนที่เราจะใช้ (SVG) สามารถวางไว้ใน Component ได้เลย
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);


function LoginPage({ onSwitchToRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(username, password);
    } catch (error) {
      alert(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-green-100 via-cyan-100 to-blue-200">
      <div className="flex flex-1 flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          {/* --- ส่วนหัวของฟอร์ม --- */}
          <div>
            {/* <img className="h-12 w-auto" src="/logo.svg" alt="Your Company" />  <-- หากมีโลโก้ */}
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              UDRU Bus Tracker
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              โปรดลงชื่อเข้าสู่ระบบเพื่อใช้งาน
            </p>
          </div>

          {/* --- ฟอร์มล็อกอิน --- */}
          <div className="mt-8">
            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* --- ช่อง Username --- */}
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                  ชื่อผู้ใช้
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <UserIcon />
                  </div>
                  <input
                    id="username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="block w-full appearance-none rounded-md border border-gray-300 pl-10 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-green-500 focus:outline-none focus:ring-green-500 sm:text-sm"
                    placeholder="รหัสนักศึกษา / บัญชีผู้ใช้"
                  />
                </div>
              </div>

              {/* --- ช่อง Password --- */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  รหัสผ่าน
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <LockIcon />
                  </div>
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full appearance-none rounded-md border border-gray-300 pl-10 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-green-500 focus:outline-none focus:ring-green-500 sm:text-sm"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* --- ปุ่ม Submit --- */}
              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex w-full justify-center rounded-md border border-transparent bg-green-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-green-300 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
                </button>
              </div>
            </form>

            <div className="mt-6 text-sm text-center">
              <p className="text-gray-600">
                ยังไม่มีบัญชี?{' '}
                <button onClick={onSwitchToRegister} className="font-medium text-green-600 hover:text-green-500">
                  สร้างบัญชีใหม่
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* --- ส่วนของรูปภาพและ Branding (ฝั่งขวา) --- */}
      <div className="relative hidden w-0 flex-1 lg:block">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src="https://cpcenter.udru.ac.th/assets/img/blog/udru_sp.jpg"
          alt="Bus on the road"
        />
        <div className="absolute inset-0 bg-green-300 mix-blend-multiply" />
        <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-8 text-white">
            <h1 className="text-4xl font-bold tracking-tight"></h1>
            <p className="mt-4 text-lg max-w-md"></p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;