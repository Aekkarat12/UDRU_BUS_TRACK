import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

// --- ไอคอนสำหรับแต่ละช่อง Input ---
const NameIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const LockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>;
const FacultyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0v-4m0 4h5m0 0v-4m0 4h5m0 0v-4m-5 4v-4" /></svg>;

function RegisterPage({ onSwitchToLogin }) {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [faculty, setFaculty] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();

  const faculties = [
    'คณะครุศาสตร์',
    'คณะเทคโนโลยีและวิศวกรรมศาสตร์',
    'คณะมนุษยศาสตร์และสังคมศาสตร์',
    'คณะวิทยาการจัดการ',
    'คณะวิทยาศาสตร์',
    'คณะพยาบาลศาสตร์'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert('รหัสผ่านไม่ตรงกัน');
      return;
    }
    if (!faculty) {
      alert('กรุณาเลือกคณะ');
      return;
    }
    setIsLoading(true);
    try {
      await register({ fullName, username, password, faculty });
      alert('ลงทะเบียนสำเร็จ! กรุณาเข้าสู่ระบบ');
      onSwitchToLogin();
    } catch (error) {
      alert(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-cyan-100 via-blue-200 to-green-100">
      <div className="relative hidden w-0 flex-1 lg:block">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src="https://storage.googleapis.com/tripniceday/uploads/places/1691747976736.jpg"
          alt="University campus"
        />
        <div className="absolute inset-0 bg-blue-500 mix-blend-multiply" />
        <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-8 text-white">
            <h1 className="text-4xl font-bold tracking-tight">เข้าร่วมเป็นส่วนหนึ่งกับเรา</h1>
            <p className="mt-4 text-lg max-w-md">สร้างบัญชีเพื่อเริ่มต้นใช้งานระบบติดตามรถรับ-ส่ง</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div>
            <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
              สร้างบัญชีใหม่
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              ลงทะเบียนเพื่อใช้งาน UDRU Bus Tracker
            </p>
          </div>
          <div className="mt-8">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">ชื่อ-นามสกุล</label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><NameIcon /></div>
                  <input id="fullName" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="block w-full appearance-none rounded-md border border-gray-300 pl-10 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm" placeholder="กรุณากรอกชื่อและนามสกุล"/>
                </div>
              </div>
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">ชื่อผู้ใช้</label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><UserIcon /></div>
                  <input id="username" type="text" required value={username} onChange={(e) => setUsername(e.target.value)} className="block w-full appearance-none rounded-md border border-gray-300 pl-10 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm" placeholder="รหัสนักศึกษา / บัญชีผู้ใช้"/>
                </div>
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">รหัสผ่าน</label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><LockIcon /></div>
                  <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="block w-full appearance-none rounded-md border border-gray-300 pl-10 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm" placeholder="••••••••"/>
                </div>
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">ยืนยันรหัสผ่าน</label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><LockIcon /></div>
                  <input id="confirmPassword" type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="block w-full appearance-none rounded-md border border-gray-300 pl-10 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm" placeholder="••••••••"/>
                </div>
              </div>
              <div>
                <label htmlFor="faculty" className="block text-sm font-medium text-gray-700">คณะ</label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"><FacultyIcon /></div>
                  <select id="faculty" required value={faculty} onChange={(e) => setFaculty(e.target.value)} className="block w-full appearance-none rounded-md border border-gray-300 pl-10 pr-3 py-2 text-gray-900 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm">
                    <option value="" disabled>-- กรุณาเลือกคณะ --</option>
                    {faculties.map((fac) => (<option key={fac} value={fac}>{fac}</option>))}
                  </select>
                </div>
              </div>
              <div>
                <button type="submit" disabled={isLoading} className="flex w-full justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-300 transition-colors">
                  {isLoading ? 'กำลังสร้างบัญชี...' : 'สร้างบัญชี'}
                </button>
              </div>
            </form>
            <div className="mt-6 text-sm text-center">
              <p className="text-gray-600">
                มีบัญชีอยู่แล้ว?{' '}
                <button onClick={onSwitchToLogin} className="font-medium text-blue-600 hover:text-blue-500">
                  เข้าสู่ระบบที่นี่
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;