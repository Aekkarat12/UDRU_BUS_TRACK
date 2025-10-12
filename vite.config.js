// vite.config.js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // <--- บรรทัดนี้สำคัญมาก
    // allowedHosts: ['.ngrok-free.app'] // ส่วนนี้ไม่จำเป็นสำหรับ LAN ลบออกได้
  }
})