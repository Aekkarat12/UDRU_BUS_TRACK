require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path'); // <--- (1) มีบรรทัดนี้แล้ว ถูกต้องครับ

const app = express();
const server = http.createServer(app);

// ตั้งค่า Socket.io ให้รับได้ทุกเว็บ (ช่วง Dev/Ngrok)
const io = new Server(server, {
  cors: {
    origin: ["*"], // อนุญาตหมด เพื่อให้ Mobile เข้าผ่าน Ngrok ได้
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// --- ฟังก์ชันสำหรับคำนวณระยะทาง ---
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; 
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 0.5 - Math.cos(dLat) / 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * (1 - Math.cos(dLon)) / 2;
    return R * 2 * Math.asin(Math.sqrt(a));
}

// --- Middleware สำหรับตรวจสอบสิทธิ์ Admin ---
const isAdmin = async (req, res, next) => {
    const userId = req.headers['x-user-id']; 
    if (!userId) {
        return res.status(401).json({ message: 'Unauthorized: Missing user credentials' });
    }
    try {
        const userResult = await pool.query('SELECT role FROM users WHERE id = $1', [userId]);
        if (userResult.rows.length === 0 || userResult.rows[0].role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden: Admin access required' });
        }
        next();
    } catch (error) {
        res.status(500).json({ message: 'Server error during authorization check' });
    }
}

// --- Authentication Endpoints ---
app.post('/api/auth/register', async (req, res) => {
  const { username, password, faculty, fullName } = req.body;
  if (!username || !password || !faculty || !fullName) {
    return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
  }
  try {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const newUser = await pool.query(
      "INSERT INTO users (username, password_hash, faculty, role, created_at, full_name) VALUES ($1, $2, $3, $4, NOW(), $5) RETURNING id, username, faculty, role, full_name",
      [username, passwordHash, faculty, 'student', fullName]
    );
    res.status(201).json(newUser.rows[0]);
  } catch (error) {
    console.error('DATABASE REGISTRATION ERROR:', error);
    if (error.code === '23505') {
        return res.status(409).json({ message: 'ชื่อผู้ใช้นี้มีอยู่แล้วในระบบ' });
    }
    res.status(500).json({ message: 'มีข้อผิดพลาดเกิดขึ้นกับเซิร์ฟเวอร์' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' });
  }
  try {
    const userResult = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }
    const user = userResult.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }
    const { password_hash, ...userData } = user;
    res.json(userData);
  } catch (error) {
    console.error('DATABASE LOGIN ERROR:', error);
    res.status(500).json({ message: 'มีข้อผิดพลาดเกิดขึ้นกับเซิร์ฟเวอร์' });
  }
});

// --- Locations Endpoints ---
app.get('/api/locations', async (req, res) => {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;
    const searchTerm = `%${search}%`;
    try {
        const totalResult = await pool.query(
            "SELECT COUNT(*) FROM locations WHERE name ILIKE $1 OR address ILIKE $1",
            [searchTerm]
        );
        const totalLocations = parseInt(totalResult.rows[0].count, 10);
        const locationsResult = await pool.query(
            `SELECT * FROM locations 
             WHERE name ILIKE $1 OR address ILIKE $1 
             ORDER BY id DESC 
             LIMIT $2 OFFSET $3`,
            [searchTerm, limit, offset]
        );
        
        const formattedLocations = locationsResult.rows.map(loc => ({
            id: loc.id,
            name: loc.name,
            address: loc.address,
            image_url: loc.image_url,
            lonlat: { lon: loc.longitude, lat: loc.latitude },
            opening_hours: loc.opening_hours,
            description: loc.description
        }));

        res.json({
            data: formattedLocations,
            pagination: {
                total: totalLocations,
                page: parseInt(page, 10),
                limit: parseInt(limit, 10),
                totalPages: Math.ceil(totalLocations / limit)
            }
        });
    } catch (error) {
        console.error('DATABASE GET LOCATIONS ERROR:', error);
        res.status(500).json({ message: 'ไม่สามารถดึงข้อมูลสถานที่ได้' });
    }
});

app.get('/api/locations/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM locations WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'ไม่พบข้อมูลสถานที่' });
    const loc = result.rows[0];
    res.json({
      id: loc.id,
      name: loc.name,
      address: loc.address,
      image_url: loc.image_url,
      description: loc.description,
      opening_hours: loc.opening_hours,
      lonlat: { lon: loc.longitude, lat: loc.latitude }
    });
  } catch (error) {
    console.error('DATABASE GET LOCATION BY ID ERROR:', error);
    res.status(500).json({ message: 'ไม่สามารถดึงข้อมูลสถานที่ได้' });
  }
});

// --- Next Bus Endpoint ---
app.post('/api/next-bus', async (req, res) => {
    const { lat, lon } = req.body;
    if (!lat || !lon) { return res.status(400).json({ message: 'Missing location data' }); }
    try {
        const locationsResult = await pool.query('SELECT id, name, latitude, longitude FROM locations');
        if (locationsResult.rows.length === 0) { return res.status(404).json({ message: 'No bus stops found' }); }
        
        let nearestStop = locationsResult.rows.reduce((prev, curr) => {
            let prevDistance = getDistance(lat, lon, prev.latitude, prev.longitude);
            let currDistance = getDistance(lat, lon, curr.latitude, curr.longitude);
            return (prevDistance < currDistance) ? prev : curr;
        });
        
        const nextArrivalResult = await pool.query(
            `SELECT arrival_time FROM schedules
             WHERE location_id = $1 AND arrival_time > NOW()::time 
             ORDER BY arrival_time ASC 
             LIMIT 1`,
            [nearestStop.id]
        );

        if (nextArrivalResult.rows.length === 0) {
            return res.json({ message: 'ไม่พบรอบรถถัดไปสำหรับวันนี้' });
        }

        res.json({
            stop_name: nearestStop.name,
            route_name: 'รถบริการ',
            arrival_time: nextArrivalResult.rows[0].arrival_time,
        });
    } catch (error) {
        console.error('DATABASE GET NEXT BUS ERROR:', error);
        res.status(500).json({ message: 'Server error while calculating next bus' });
    }
});

// --- Timetable ---
app.get('/api/schedules', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT s.id, s.arrival_time, l.name as location_name 
             FROM schedules s
             JOIN locations l ON s.location_id = l.id
             ORDER BY l.name, s.arrival_time`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('DATABASE GET SCHEDULE ERROR:', error);
        res.status(500).json({ message: 'ไม่สามารถดึงข้อมูลตารางเวลาได้' });
    }
});

// --- Admin Endpoints (Users/Drivers/Locations/Schedules) ---
app.get('/api/admin/users', isAdmin, async (req, res) => {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;
    const searchTerm = `%${search}%`;
    try {
        const totalResult = await pool.query(
            "SELECT COUNT(*) FROM users WHERE username ILIKE $1 OR full_name ILIKE $1",
            [searchTerm]
        );
        const totalUsers = parseInt(totalResult.rows[0].count, 10);
        const usersResult = await pool.query(
            `SELECT id, username, full_name, role, faculty 
             FROM users 
             WHERE username ILIKE $1 OR full_name ILIKE $1 
             ORDER BY id DESC 
             LIMIT $2 OFFSET $3`,
            [searchTerm, limit, offset]
        );
        res.json({
            data: usersResult.rows,
            pagination: {
                total: totalUsers,
                page: parseInt(page, 10),
                limit: parseInt(limit, 10),
                totalPages: Math.ceil(totalUsers / limit)
            }
        });
    } catch (error) {
        console.error('DATABASE GET ALL USERS ERROR:', error);
        res.status(500).json({ message: 'ไม่สามารถดึงข้อมูลผู้ใช้ได้' });
    }
});

// Bus lines & Stops Endpoint 
// 1. ดึงข้อมูลสายรถทั้งหมด (สำหรับหน้า RouteSelectionPage)
app.get('/api/bus-lines', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM bus_lines ORDER BY id ASC');
        res.json(result.rows);
    } catch (error) {
        console.error('GET BUS LINES ERROR:', error);
        res.status(500).json({ mesage: 'ไม่สามารถดึงข้อมูลสายรถได้' });
    }
});

// 2. ดึงข้อมูลสายรถเจาะจง พร้อมจุดจอดทั้งหมด (สำหรับหน้า RouteDetailPage)
app.get('/api/bus-lines/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // 2.1 ดึงข้อมูลสายรถมาก่อน
        const lineResult = await pool.query('SELECT * FROM bus_lines WHERE id = $1', [id]);
        
        if (lineResult.rows.length === 0) {
            return res.status(404).json({ message: 'ไม่พบสายรถนี้' });
        }
        // 2.2 ดึงจุดจอดของสายนี้ (เรียงตามลำดับ stop_order)
        const stopResult = await pool.query(
            'SELECT * FROM bus_stops WHERE line_id = $1 ORDER BY stop_order ASC',[id]
        );
        // 2.3 ส่งข้อมูลกลับไปรวมกัน
        const lineData = lineResult.rows[0];
        lineData.stops = stopResult.rows; //ยัดจุดจอดใส่เข้าไปในฐานข้อมูล

        res.json(lineData);

    } catch (error) {
        console.error('GET BUS LINE DETAIL ERROR:', error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึึงข้อมูล'});
    }
});

// Admin จัดการสายรถ (Bus Lines)
// เพิ่มสายรถใหม่ 
app.post('/api/admin/bus-lines', isAdmin, async (req, res) => {
    const { name, description, map_image_url, color_code } = req.body;
    if (!name) return res.status(400).json({ message: 'กรุณาระบุชื่อสายรถ' });

    try {
        const newLine = await pool.query(
            "INSERT INTO bus_lines (name, description, map_image_url, color_code) VALUES ($1, $2, $3, $4) RETURNING *",
            [name, description, map_image_url, color_code]
        );
        res.status(201).json(newLine.rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'เพิ่มสายรถไม่สำเร็จ' });
    }
});

// แก้ไขสายรถ (PUT)
app.put('/api/admin/bus-lines/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    const { name, description, color_code, map_image_url } = req.body;

    if (!name) return res.status(400).json({ message: 'กรุณาระบุชื่อสายรถ' });

    try {
        const updatedLine = await pool.query(
            "UPDATE bus_lines SET name = $1, description = $2, color_code = $3, map_image_url = $4 WHERE id = $5 RETURNING *",
            [name, description, color_code, map_image_url, id]
        );

        if (updatedLine.rows.length === 0) {
            return res.status(404).json({ message: 'ไม่พบสายรถนี้' });
        }

        res.json(updatedLine.rows[0]);
    } catch (error) {
        console.error('UPDATE BUS LINE ERROR:', error);
        res.status(500).json({ message: 'แก้ไขสายรถไม่สำเร็จ' });
    }
});

// ลบสายรถ (จุดจอดข้างในจะหายไปด้วยเพราะเราตั้ง ON DELETE CASCADE ไว้)
app.delete('/api/admin/bus-lines/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM bus_lines WHERE id = $1', [id]);
        res.json({ mesage: 'ลบสายรถเรียบร้อยแล้ว'});
    }catch (error) {
        res.status(500).json({ message: 'ลบสายรถไม่สำเร็จ'});
    } 
});

// Admin จัดการจุดจอดรถ (Bus Stops)
// เพิ่มจุดจอดใหม่
app.post('/api/admin/bus-stops', isAdmin, async (req,res) => {
    const { line_id, name, detail, image_url, stop_order } = req.body;

    // line_id สำคัญมาก! ต้องรู้ว่าจุดจอดนี้ของสายไหน
    if (!line_id || !name) return res.status(400).json({ message: 'ข้อมูลไม่ครบถ้วน'});

    try {
        const newStop = await pool.query(
            "INSERT INTO bus_stops (line_id, name, detail, image_url, stop_order) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [line_id, name, detail, image_url, stop_order || 0]
        );
        res.status(201).json(newStop.rows[0]);
    }catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เพิ่มจุดจอดไม่สำเร็จ'});
    }
});

// ลบจุดจอด
app.delete('/api/admin/bus-stops/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM bus_stops WHERE id = $1',[id]);
        res.json({ message: 'ลบจุดจอดเรียบร้อยแล้ว'});
    } catch (error) {
        res.status(500).json({ message: 'ลบจุดจอดไม่สำเร็จ' });
    }
});

app.post('/api/admin/users', isAdmin, async (req, res) => {
    const { username, password, full_name, role, faculty } = req.body;
    if (!username || !password || !full_name || !role) {
        return res.status(400).json({ message: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' });
    }
    try {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const newUser = await pool.query(
            "INSERT INTO users (username, password_hash, full_name, role, faculty, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id, username, full_name, role, faculty",
            [username, passwordHash, full_name, role, faculty]
        );
        res.status(201).json(newUser.rows[0]);
    } catch (error) {
        console.error('DATABASE ADMIN ADD USER ERROR:', error);
        if (error.code === '23505') {
            return res.status(409).json({ message: 'Username นี้มีอยู่แล้วในระบบ' });
        }
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเพิ่มผู้ใช้' });
    }
});

app.put('/api/admin/users/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    const { role, full_name, username, faculty } = req.body;
    if (!role || !full_name || !username || !['student', 'driver', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Invalid or missing data' });
    }
    try {
        const updatedUser = await pool.query(
            "UPDATE users SET role = $1, full_name = $2, username = $3, faculty = $4 WHERE id = $5 RETURNING id, username, role, faculty, full_name",
            [role, full_name, username, (role === 'student' ? faculty : null), id]
        );
        if (updatedUser.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(updatedUser.rows[0]);
    } catch (error) {
        console.error('DATABASE UPDATE USER ERROR:', error);
        if (error.code === '23505') { 
            return res.status(409).json({ message: 'Username นี้มีอยู่แล้วในระบบ' });
        }
        res.status(500).json({ message: 'Failed to update user' });
    }
});

app.delete('/api/admin/users/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        const deleteResult = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
        if (deleteResult.rowCount === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ message: `User with id ${id} deleted successfully.` });
    } catch (error) {
        console.error('DATABASE DELETE USER ERROR:', error);
        res.status(500).json({ message: 'Failed to delete user' });
    }
});

app.get('/api/admin/dashboard-stats', isAdmin, async (req, res) => {
  try {
    const totalUsersQuery = pool.query("SELECT COUNT(*) FROM users WHERE role = 'student'");
    const totalDriversQuery = pool.query("SELECT COUNT(*) FROM users WHERE role = 'driver'");
    const totalBusesQuery = pool.query("SELECT COUNT(*) FROM buses");
    const totalLocationsQuery = pool.query("SELECT COUNT(*) FROM locations");
    const recentActivitiesQuery = pool.query(
        "SELECT id, username, 'ลงทะเบียนผู้ใช้ใหม่' as action, created_at FROM users ORDER BY created_at DESC LIMIT 4"
    );

    const [totalUsersResult, totalDriversResult, totalBusesResult, totalLocationsResult, recentActivitiesResult] = await Promise.all([
        totalUsersQuery, totalDriversQuery, totalBusesQuery, totalLocationsQuery, recentActivitiesQuery
    ]);
    
    res.json({
        stats: {
            totalUsers: totalUsersResult.rows[0].count,
            totalDrivers: totalDriversResult.rows[0].count,
            totalBuses: totalBusesResult.rows[0].count,
            totalLocations: totalLocationsResult.rows[0].count
        },
        recentActivities: recentActivitiesResult.rows
    });
  } catch (error) {
    console.error('DATABASE GET DASHBOARD STATS ERROR:', error);
    res.status(500).json({ message: 'ไม่สามารถดึงข้อมูล Dashboard ได้' });
  }
});

app.get('/api/admin/faculty-stats', isAdmin, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT faculty, COUNT(*) as user_count 
            FROM users 
            WHERE role = 'student' AND faculty IS NOT NULL
            GROUP BY faculty 
            ORDER BY user_count DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('DATABASE GET FACULTY STATS ERROR:', error);
        res.status(500).json({ message: 'ไม่สามารถดึงข้อมูลสถิติคณะได้' });
    }
});

app.get('/api/admin/drivers', isAdmin, async (req, res) => {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;
    const searchTerm = `%${search}%`;
    try {
        const totalResult = await pool.query(
            "SELECT COUNT(*) FROM users WHERE role = 'driver' AND (username ILIKE $1 OR full_name ILIKE $1)",
            [searchTerm]
        );
        const totalDrivers = parseInt(totalResult.rows[0].count, 10);
        const driversResult = await pool.query(
            `SELECT id, username, full_name 
             FROM users 
             WHERE role = 'driver' AND (username ILIKE $1 OR full_name ILIKE $1)
             ORDER BY id DESC 
             LIMIT $2 OFFSET $3`,
            [searchTerm, limit, offset]
        );
        
        res.json({
            data: driversResult.rows,
            pagination: {
                total: totalDrivers,
                page: parseInt(page, 10),
                limit: parseInt(limit, 10),
                totalPages: Math.ceil(totalDrivers / limit)
            }
        });
    } catch (error) {
        console.error('DATABASE GET DRIVERS ERROR:', error);
        res.status(500).json({ message: 'ไม่สามารถดึงข้อมูลคนขับรถได้' });
    }
});

app.post('/api/admin/drivers', isAdmin, async (req, res) => {
    const { username, password, full_name } = req.body;
    if (!username || !password || !full_name) {
        return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
    }
    try {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const newDriver = await pool.query(
            "INSERT INTO users (username, password_hash, full_name, role, created_at) VALUES ($1, $2, $3, 'driver', NOW()) RETURNING id, username, full_name, role",
            [username, passwordHash, full_name]
        );
        res.status(201).json(newDriver.rows[0]);
    } catch (error) {
        console.error('DATABASE ADD DRIVER ERROR:', error);
        if (error.code === '23505') {
            return res.status(409).json({ message: 'Username นี้มีอยู่แล้วในระบบ' });
        }
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเพิ่มคนขับรถ' });
    }
});

app.delete('/api/admin/drivers/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        const deleteResult = await pool.query("DELETE FROM users WHERE id = $1 AND role = 'driver' RETURNING id", [id]);
        if (deleteResult.rowCount === 0) {
            return res.status(404).json({ message: 'ไม่พบข้อมูลคนขับรถ' });
        }
        res.status(200).json({ message: `Driver with id ${id} deleted successfully.` });
    } catch (error) {
        console.error('DATABASE DELETE DRIVER ERROR:', error);
        res.status(500).json({ message: 'ลบข้อมูลคนขับรถล้มเหลว' });
    }
});

app.put('/api/admin/drivers/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    const { full_name, username } = req.body;
    if (!full_name || !username) {
        return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
    }
    try {
        const updatedDriver = await pool.query(
            "UPDATE users SET full_name = $1, username = $2 WHERE id = $3 AND role = 'driver' RETURNING id, username, full_name, role",
            [full_name, username, id]
        );
        if (updatedDriver.rows.length === 0) {
            return res.status(404).json({ message: 'ไม่พบข้อมูลคนขับรถ' });
        }
        res.json(updatedDriver.rows[0]);
    } catch (error) {
        console.error('DATABASE UPDATE DRIVER ERROR:', error);
        if (error.code === '23505') {
            return res.status(409).json({ message: 'Username นี้มีอยู่แล้วในระบบ' });
        }
        res.status(500).json({ message: 'อัปเดตข้อมูลคนขับรถล้มเหลว' });
    }
});

app.post('/api/admin/locations', isAdmin, async (req, res) => {
    const { name, address, latitude, longitude, image_url, description, opening_hours } = req.body;
    if (!name || !address || !latitude || !longitude) {
        return res.status(400).json({ message: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' });
    }
    try {
        const newLocation = await pool.query(
            "INSERT INTO locations (name, address, latitude, longitude, image_url, description, opening_hours) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
            [name, address, latitude, longitude, image_url, description, opening_hours]
        );
        res.status(201).json(newLocation.rows[0]);
    } catch (error) {
        console.error('DATABASE ADD LOCATION ERROR:', error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเพิ่มสถานที่' });
    }
});

app.put('/api/admin/locations/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    const { name, address, latitude, longitude, image_url, description, opening_hours } = req.body;
    if (!name || !address || !latitude || !longitude) {
        return res.status(400).json({ message: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' });
    }
    try {
        const updatedLocation = await pool.query(
            "UPDATE locations SET name=$1, address=$2, latitude=$3, longitude=$4, image_url=$5, description=$6, opening_hours=$7 WHERE id=$8 RETURNING *",
            [name, address, latitude, longitude, image_url, description, opening_hours, id]
        );
        if (updatedLocation.rows.length === 0) return res.status(404).json({ message: 'ไม่พบสถานที่' });
        res.json(updatedLocation.rows[0]);
    } catch (error) {
        console.error('DATABASE UPDATE LOCATION ERROR:', error);
        res.status(500).json({ message: 'อัปเดตข้อมูลสถานที่ล้มเหลว' });
    }
});

app.delete('/api/admin/locations/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        const deleteResult = await pool.query("DELETE FROM locations WHERE id = $1 RETURNING id", [id]);
        if (deleteResult.rowCount === 0) return res.status(404).json({ message: 'ไม่พบสถานที่' });
        res.status(200).json({ message: `Location with id ${id} deleted successfully.` });
    } catch (error) {
        console.error('DATABASE DELETE LOCATION ERROR:', error);
        res.status(500).json({ message: 'ลบข้อมูลสถานที่ล้มเหลว' });
    }
});

app.post('/api/admin/schedules', isAdmin, async (req, res) => {
    const { location_id, arrival_time } = req.body;
    if (!location_id || !arrival_time) {
        return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
    }
    try {
        const newSchedule = await pool.query(
            "INSERT INTO schedules (location_id, arrival_time) VALUES ($1, $2) RETURNING *",
            [location_id, arrival_time]
        );
        res.status(201).json(newSchedule.rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเพิ่มตารางเวลา' });
    }
});

app.delete('/api/admin/schedules/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        const deleteResult = await pool.query("DELETE FROM schedules WHERE id = $1 RETURNING id", [id]);
        if (deleteResult.rowCount === 0) return res.status(404).json({ message: 'ไม่พบข้อมูลตารางเวลา' });
        res.status(200).json({ message: `Schedule with id ${id} deleted.` });
    } catch (error) {
        res.status(500).json({ message: 'ลบข้อมูลตารางเวลาล้มเหลว' });
    }
});

// ==========================================
//  ส่วนจัดการสายรถและจุดจอด (Bus Lines & Stops)
// ==========================================

// 1. ดึงข้อมูลสายรถทั้งหมด (Bus Lines & Stops)
app.get('/api/bus-lines', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM bus_lines ORDER BY id ASC');
        res.json(result.rows);
    } catch (error) {
        console.error('GET BUS LINES ERROR:', error);
        res.status(500).json({ message: 'ไม่สามารถดึงข้อมูลสายรถได้' });
    }
});

// 2. ดึงข้อมูลสายรถเจาะจง พร้อมจุดจอด
app.get('/api/bus-lines/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // 2.1 ดึงข้อมูลสายรถ
        const lineResult = await pool.query('SELECT * FROM bus_lines WHERE id = $1', [id]);
        
        if (lineResult.rows.length === 0) {
            return res.status(404).json({ message: 'ไม่พบสายรถนี้' });
        }
        // 2.2 ดึงจุดจอด
        const stopResult = await pool.query(
            'SELECT * FROM bus_stops WHERE line_id = $1 ORDER BY stop_order ASC', [id]
        );
        // 2.3 รวมข้อมูล
        const lineData = lineResult.rows[0];
        lineData.stops = stopResult.rows; 

        res.json(lineData);
    } catch (error) {
        console.error('GET BUS LINE DETAIL ERROR:', error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
    }
});

// --- Admin: Bus Lines ---

app.post('/api/admin/bus-lines', isAdmin, async (req, res) => {
    const { name, description, map_image_url, color_code } = req.body;
    if (!name) return res.status(400).json({ message: 'กรุณาระบุชื่อสายรถ' });

    try {
        const newLine = await pool.query(
            "INSERT INTO bus_lines (name, description, map_image_url, color_code) VALUES ($1, $2, $3, $4) RETURNING *",
            [name, description, map_image_url, color_code]
        );
        res.status(201).json(newLine.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เพิ่มสายรถไม่สำเร็จ' });
    }
});

app.delete('/api/admin/bus-lines/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM bus_lines WHERE id = $1', [id]);
        res.json({ message: 'ลบสายรถเรียบร้อยแล้ว' });
    } catch (error) {
        res.status(500).json({ message: 'ลบสายรถไม่สำเร็จ' });
    }
});

// --- Admin: Bus Stops ---

app.post('/api/admin/bus-stops', isAdmin, async (req, res) => {
    // แก้ไข line_id เป็น lines_id เพื่อให้ตรงกับ Database
    const { line_id, name, detail, image_url, stop_order } = req.body;

    if (!line_id || !name) return res.status(400).json({ message: 'ข้อมูลไม่ครบถ้วน' });

    try {
        const newStop = await pool.query(
            "INSERT INTO bus_stops (line_id, name, detail, image_url, stop_order) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [line_id, name, detail, image_url, stop_order || 0]
        );
        res.status(201).json(newStop.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เพิ่มจุดจอดไม่สำเร็จ' });
    }
});

app.delete('/api/admin/bus-stops/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM bus_stops WHERE id = $1', [id]);
        res.json({ message: 'ลบจุดจอดเรียบร้อยแล้ว' });
    } catch (error) {
        res.status(500).json({ message: 'ลบจุดจอดไม่สำเร็จ' });
    }
});

// ==========================================
// จบส่วน Bus Lines & Stops
// ==========================================

// --- Real-time Socket.io Logic ---
io.on('connection', (socket) => {
  console.log('A user connected via WebSocket:', socket.id);

  socket.on('send-location', async (locationData) => {
    try {
      const userId = locationData.id.split('-')[1];
      if (userId) {
        const userResult = await pool.query('SELECT full_name FROM users WHERE id = $1', [userId]);
        if (userResult.rows.length > 0) {
          const dataToSend = {
            ...locationData,
            driver_name: userResult.rows[0].full_name
          };
          socket.broadcast.emit('receive-location', dataToSend);
          return;
        }
      }
    } catch (error) {
      console.error("Error fetching driver name:", error);
    }
    socket.broadcast.emit('receive-location', locationData);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected from WebSocket:', socket.id);
  });
});

// --- [จุดที่เพิ่มเข้ามาใหม่] Serve Frontend Files ---
// (ต้องแน่ใจว่าวาง folder dist ไว้ใน server แล้วนะครับ)

// 1. บอก Express ว่าไฟล์รูป/css/js ของ Frontend อยู่ในโฟลเดอร์ dist
app.use(express.static(path.join(__dirname, 'dist')));

// 2. ถ้า User เข้าลิงก์อะไรที่ไม่ใช่ API ข้างบน ให้ส่งไฟล์หน้าเว็บ (index.html) ไปให้
// (เพื่อให้ React Router ทำงานต่อได้)
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });

// ----------------------------------------------

// --- Start the Server ---
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});