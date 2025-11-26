// src/services/socketService.js

import { io } from 'socket.io-client';

// 1. เชื่อมต่อ Socket ทันทีที่ service ถูก import และเก็บ instance ไว้
   const socket = io("http://localhost:3001");
// const socket = io("https://d77a6dae3016.ngrok-free.app");

// 2. สร้างฟังก์ชันสำหรับให้ Component อื่นๆ เรียกใช้
const socketService = {
  // ฟังก์ชันสำหรับ "รอฟัง" event จาก server
  onReceiveLocation: (callback) => {
    socket.on('receive-location', callback);
  },

  // ฟังก์ชันสำหรับ "ส่ง" event ไปยัง server
  sendLocation: (locationData) => {
    socket.emit('send-location', locationData);
  },
  
  // ฟังก์ชันสำหรับ "หยุดฟัง" event เพื่อป้องกัน memory leak
  offReceiveLocation: () => {
    socket.off('receive-location');
  }
};

export default socketService;