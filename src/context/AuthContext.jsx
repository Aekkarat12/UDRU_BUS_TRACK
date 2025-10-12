import { createContext, useContext, useState } from 'react';
import authService from '../services/authService.js';

// 1. สร้าง Context object
const AuthContext = createContext(null);

// 2. สร้าง Provider Component
// Component นี้จะทำหน้าที่เก็บ state และฟังก์ชันต่างๆ ที่เกี่ยวกับ user
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // ฟังก์ชันสำหรับ Login ที่จะถูกเรียกใช้จาก LoginPage
  const login = async (username, password) => {
    // เรียกใช้ authService ที่เราสร้างไว้
    const userData = await authService.login(username, password);
    setUser(userData);
    return userData;
  };
  
  // ฟังก์ชันสำหรับ Register ที่จะถูกเรียกใช้จาก RegisterPage
  const register = async (userData) => {
    const newUser = await authService.register(userData);
    // หลังจากลงทะเบียนสำเร็จ ให้ login อัตโนมัติ
    setUser(newUser);
    return newUser;
  };

  // ฟังก์ชันสำหรับ Logout
  const logout = () => {
    setUser(null);
  };

  // ค่าทั้งหมดที่จะส่งให้ child components ผ่าน context
  const value = { user, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 3. สร้าง Custom Hook เพื่อให้เรียกใช้ง่าย
// ทำให้ Component อื่นๆ ไม่ต้อง import useContext และ AuthContext เอง
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}