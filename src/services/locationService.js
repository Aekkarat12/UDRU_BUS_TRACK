// src/services/locationService.js

const API_BASE_URL = 'http://localhost:3001';

const locationService = {
  /**
   * Fetches all locations from the server.
   * @returns {Promise<object>} An object containing location data and pagination info.
   */
  getLocations: async () => {
    // เพิ่ม limit=200 เพื่อให้ดึงข้อมูลสถานที่มาทั้งหมดในหน้าแผนที่
    const response = await fetch(`${API_BASE_URL}/api/locations?limit=200`);
    if (!response.ok) {
      throw new Error('Failed to fetch locations from the server.');
    }
    // ส่งกลับไปทั้ง object ที่มี key `data`
    return response.json();
  }
};

export default locationService;