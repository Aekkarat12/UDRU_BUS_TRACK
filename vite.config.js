// // vite.config.js
// import react from '@vitejs/plugin-react'
// import { defineConfig } from 'vite'

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     host: true, // <--- บรรทัดนี้สำคัญมาก
//     // allowedHosts: ['.ngrok-free.app'] // ส่วนนี้ไม่จำเป็นสำหรับ LAN ลบออกได้
//   }
// })

// vite.config.js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    // เพิ่มส่วนนี้เข้าไปครับ
    proxy: {
      '/socket.io': {
        target: 'http://localhost:3001', // <-- แก้เลข 3000 เป็นพอร์ต Backend ของคุณ
        ws: true, // สำคัญมาก! บอกว่าให้รองรับ WebSocket
        changeOrigin: true
      },
      '/api': { // ถ้าคุณมี API endpoint ด้วย
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
})