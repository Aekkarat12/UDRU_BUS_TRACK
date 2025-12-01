// // src/services/socketService.js

// import { io } from 'socket.io-client';

// // 1. เชื่อมต่อ Socket ทันทีที่ service ถูก import และเก็บ instance ไว้
//    const socket = io("http://localhost:3001");
// // const socket = io("https://d77a6dae3016.ngrok-free.app");

// // 2. สร้างฟังก์ชันสำหรับให้ Component อื่นๆ เรียกใช้
// const socketService = {
//   // ฟังก์ชันสำหรับ "รอฟัง" event จาก server
//   onReceiveLocation: (callback) => {
//     socket.on('receive-location', callback);
//   },

//   // ฟังก์ชันสำหรับ "ส่ง" event ไปยัง server
//   sendLocation: (locationData) => {
//     socket.emit('send-location', locationData);
//   },
  
//   // ฟังก์ชันสำหรับ "หยุดฟัง" event เพื่อป้องกัน memory leak
//   offReceiveLocation: () => {
//     socket.off('receive-location');
//   }
// };

// export default socketService;

// src/services/socketService.js - Ngrok Version

import { io } from 'socket.io-client';

// เปลี่ยนเป็น Ngrok URL ของ Backend
const SOCKET_URL = window.location.origin;
// const SOCKET_URL = "https://a342eac36a58.ngrok-free.app"; // เปลี่ยนเป็น URL ของคุณ

const socket = io(SOCKET_URL, {
  transports: ['websocket', 'polling'], // ลองทั้ง 2 วิธี
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
});

// เพิ่ม event listeners สำหรับ debug
socket.on('connect', () => {
  console.log('✅ Socket connected:', socket.id);
});

socket.on('connect_error', (error) => {
  console.error('❌ Socket connection error:', error);
});

socket.on('disconnect', (reason) => {
  console.log('🔌 Socket disconnected:', reason);
});

const socketService = {
  onReceiveLocation: (callback) => {
    socket.on('receive-location', callback);
  },

  sendLocation: (locationData) => {
    socket.emit('send-location', locationData);
  },
  
  offReceiveLocation: () => {
    socket.off('receive-location');
  }
};

export default socketService;