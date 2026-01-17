import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

function AdminStopManagementPage() {
  const { user } = useAuth();
  
  // State เก็บข้อมูล
  const [busLines, setBusLines] = useState([]); // รายชื่อสายรถทั้งหมด (สำหรับ Dropdown)
  const [selectedLineId, setSelectedLineId] = useState(''); // เก็บ ID สายรถที่ถูกเลือก
  const [stops, setStops] = useState([]); // เก็บจุดจอดของสายที่เลือก
  
  // State สำหรับฟอร์มเพิ่มจุดจอด
  const [newStop, setNewStop] = useState({
    name: '',
    detail: '',
    image_url: '',
    stop_order: 1
  });

  // 1. โหลดรายชื่อสายรถทันทีที่เข้าหน้าเว็บ
  useEffect(() => {
    const fetchLines = async () => {
      try {
        const res = await fetch('/api/bus-lines');
        const data = await res.json();
        setBusLines(data);
      } catch (err) {
        console.error("Error fetching lines:", err);
      }
    };
    fetchLines();
  }, []);

  // 2. เมื่อมีการเลือกสายรถ (selectedLineId เปลี่ยน) ให้ไปดึงจุดจอดของสายนั้นมา
  useEffect(() => {
    if (!selectedLineId) {
        setStops([]); // ถ้าไม่เลือก ล้างข้อมูลทิ้ง
        return;
    }
    fetchStopsByLine();
  }, [selectedLineId]);

  const fetchStopsByLine = async () => {
    try {
        const res = await fetch(`/api/bus-lines/${selectedLineId}`);
        const data = await res.json();
        // API นี้ส่งกลับมาเป็น object ที่มี key ชื่อ stops
        setStops(data.stops || []);
        
        // Auto increment order (อำนวยความสะดวก: ให้ลำดับถัดไปรันอัตโนมัติ)
        const nextOrder = (data.stops?.length || 0) + 1;
        setNewStop(prev => ({ ...prev, stop_order: nextOrder }));

    } catch (err) {
        console.error("Error fetching stops:", err);
    }
  };

  // ฟังก์ชันบันทึกข้อมูล
  const handleAddStop = async (e) => {
    e.preventDefault();
    if (!selectedLineId) return alert('กรุณาเลือกสายรถก่อน');

    try {
      const res = await fetch('/api/admin/bus-stops', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user?.id
        },
        body: JSON.stringify({
            ...newStop,
            line_id: selectedLineId // สำคัญ! ต้องระบุว่าจุดจอดนี้ของสายไหน
        })
      });

      if (res.ok) {
        alert('เพิ่มจุดจอดเรียบร้อย!');
        setNewStop({ name: '', detail: '', image_url: '', stop_order: stops.length + 2 }); // ล้างฟอร์ม
        fetchStopsByLine(); // โหลดตารางใหม่
      } else {
        const errorData = await res.json();
        alert('เพิ่มไม่สำเร็จ: ' + errorData.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ฟังก์ชันลบ
  const handleDeleteStop = async (id) => {
    if(!confirm("ต้องการลบจุดจอดนี้ใช่ไหม?")) return;
    try {
      const res = await fetch(`/api/admin/bus-stops/${id}`, {
        method: 'DELETE',
        headers: { 'x-user-id': user?.id }
      });
      if (res.ok) fetchStopsByLine();
    } catch (err) {
        console.error(err);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">จัดการจุดจอดรถ (Bus Stops)</h1>

      {/* ส่วนที่ 1: เลือกสายรถ */}
      <div className="bg-white p-6 rounded-xl shadow-sm mb-8 border border-gray-200">
        <label className="block text-gray-700 font-bold mb-2">เลือกสายรถที่ต้องการจัดการ:</label>
        <select 
            className="w-full border p-3 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
            value={selectedLineId}
            onChange={(e) => setSelectedLineId(e.target.value)}
        >
            <option value="">-- กรุณาเลือกสายรถ --</option>
            {busLines.map(line => (
                <option key={line.id} value={line.id}>{line.name}</option>
            ))}
        </select>
      </div>

      {/* ส่วนที่ 2: แสดงฟอร์มและตาราง (จะโชว์ก็ต่อเมื่อเลือกสายรถแล้ว) */}
      {selectedLineId && (
        <>
            {/* ฟอร์มเพิ่มจุดจอด */}
            <div className="bg-green-50 p-6 rounded-xl shadow-sm mb-8 border border-green-200">
                <h3 className="text-lg font-bold text-green-800 mb-4">📍 เพิ่มจุดจอดใหม่</h3>
                <form onSubmit={handleAddStop} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm text-gray-600">ชื่อจุดจอด</label>
                        <input 
                            type="text" 
                            className="w-full border p-2 rounded" 
                            placeholder="เช่น หน้าหอพักชาย"
                            value={newStop.name}
                            onChange={e => setNewStop({...newStop, name: e.target.value})}
                            required
                        />
                    </div>
                    <div>
                        <label className="text-sm text-gray-600">ลำดับที่ (Order)</label>
                        <input 
                            type="number" 
                            className="w-full border p-2 rounded" 
                            value={newStop.stop_order}
                            onChange={e => setNewStop({...newStop, stop_order: parseInt(e.target.value)})}
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-sm text-gray-600">รายละเอียดเพิ่มเติม</label>
                        <textarea 
                            className="w-full border p-2 rounded" 
                            rows="2"
                            value={newStop.detail}
                            onChange={e => setNewStop({...newStop, detail: e.target.value})}
                        ></textarea>
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-sm text-gray-600">ลิงก์รูปภาพ (URL)</label>
                        <input 
                            type="text" 
                            className="w-full border p-2 rounded" 
                            placeholder="/uploads/stop1.jpg หรือ https://..."
                            value={newStop.image_url}
                            onChange={e => setNewStop({...newStop, image_url: e.target.value})}
                        />
                    </div>
                    <button type="submit" className="md:col-span-2 bg-green-600 text-white py-2 rounded hover:bg-green-700 font-bold shadow">
                        บันทึกจุดจอด
                    </button>
                </form>
            </div>

            {/* ตารางรายชื่อจุดจอด */}
            <div className="bg-white rounded-xl shadow overflow-hidden">
                <div className="p-4 bg-gray-100 border-b font-bold text-gray-700">
                    รายชื่อจุดจอดในเส้นทางนี้ ({stops.length} จุด)
                </div>
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b text-sm text-gray-500">
                        <tr>
                            <th className="p-4 w-20 text-center">ลำดับ</th>
                            <th className="p-4 w-24">รูปภาพ</th>
                            <th className="p-4">ชื่อจุดจอด</th>
                            <th className="p-4 text-right">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stops.length === 0 ? (
                            <tr><td colSpan="4" className="p-8 text-center text-gray-400">ยังไม่มีจุดจอดในสายนี้</td></tr>
                        ) : (
                            stops.map((stop) => (
                                <tr key={stop.id} className="border-b hover:bg-gray-50">
                                    <td className="p-4 text-center font-bold text-gray-500">{stop.stop_order}</td>
                                    <td className="p-4">
                                        <img 
                                            src={stop.image_url} 
                                            className="w-16 h-12 object-cover rounded border"
                                            onError={(e) => e.target.src = 'https://placehold.co/100x100?text=No+Img'}
                                        />
                                    </td>
                                    <td className="p-4">
                                        <div className="font-bold text-gray-800">{stop.name}</div>
                                        <div className="text-xs text-gray-500 truncate w-64">{stop.detail}</div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button 
                                            onClick={() => handleDeleteStop(stop.id)}
                                            className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1 rounded transition"
                                        >
                                            ลบ
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </>
      )}
    </div>
  );
}

export default AdminStopManagementPage;