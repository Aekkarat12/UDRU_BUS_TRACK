// // The base URL for all authentication-related API calls
// const API_URL = 'http://localhost:3001/api/auth';

// const authService = {
//   /**
//    * Logs in a user.
//    * @param {string} username - The user's username.
//    * @param {string} password - The user's password.
//    * @returns {Promise<object>} The user data from the server.
//    */
//   login: async (username, password) => {
//     const response = await fetch(`${API_URL}/login`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({ username, password }),
//     });

//     const data = await response.json();

//     if (!response.ok) {
//       throw new Error(data.message || 'การเข้าสู่ระบบล้มเหลว');
//     }
//     return data;
//   },

//   /**
//    * Registers a new user.
//    * @param {object} userData - The user's registration data (e.g., { fullName, username, password, faculty }).
//    * @returns {Promise<object>} The new user data from the server.
//    */
//   // ---[ 1. แก้ไขให้รับ userData เป็น object เดียว ]---
//   register: async (userData) => {
//     const response = await fetch(`${API_URL}/register`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       // ---[ 2. ส่ง userData ทั้งหมดไปใน body ]---
//       body: JSON.stringify(userData),
//     });

//     const data = await response.json();
    
//     if (!response.ok) {
//         throw new Error(data.message || 'การลงทะเบียนล้มเหลว');
//     }
//     return data;
//   },
// };

// export default authService;

// src/services/authService.js - Ngrok Version

// import { API_URL } from '../apiConfig.js';
const API_URL = "";

const authService = {
  /**
   * Logs in a user.
   */
  login: async (username, password) => {
    try {
      // ✅ แก้จุดที่ 1: ใส่ URL ตรงๆ (Relative Path)
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'การเข้าสู่ระบบล้มเหลว');
      }
      
      console.log('✅ Login successful:', data);
      return data;
    } catch (error) {
      console.error('❌ Login error:', error);
      throw error;
    }
  },

  /**
   * Registers a new user.
   */
  register: async (userData) => {
    try {
      // ✅ แก้จุดที่ 2: ใส่ URL ตรงๆ (Relative Path)
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'การลงทะเบียนล้มเหลว');
      }
      
      console.log('✅ Register successful:', data);
      return data;
    } catch (error) {
      console.error('❌ Register error:', error);
      throw error;
    }
  },
};

export default authService;