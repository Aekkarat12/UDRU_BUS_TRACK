import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext'; // เรียกใช้ AuthContext

function AdminRouteManagementPage() {
  const { user } = useAuth(); // ดึง user ปัจจุบันมาดู (เพื่อเอา ID)
  const [busLines, setBusLines] = useState([]);
  
  // State สำหรับฟอร์มเพิ่มข้อมูล
  const [newLine, setNewLine] = useState({
    name: '',
    description: '',
    color_code: '#00AA00'
  });

  // ดึงข้อมูลเมื่อเข้าหน้าเว็บ
  useEffect(() => {
    fetchBusLines();
  }, []);

  const fetchBusLines = async () => {
    try {
      const res = await fetch('/api/bus-lines');
      const data = await res.json();
      setBusLines(data);
    } catch (err) {
      console.error(err);
    }
  };

  // ฟังก์ชันเพิ่มสายรถ
  const handleAddLine = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/bus-lines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user?.id // ⚠️ สำคัญ! ต้องส่ง ID Admin ไปยืนยันตัวตน
        },
        body: JSON.stringify(newLine)
      });

      if (res.ok) {
        alert('เพิ่มสายรถสำเร็จ!');
        setNewLine({ name: '', description: '', color_code: '#00AA00' }); // ล้างฟอร์ม
        fetchBusLines(); // ดึงข้อมูลใหม่
      } else {
        alert('เพิ่มไม่สำเร็จ กรุณาเช็คสิทธิ์ Admin');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ฟังก์ชันลบสายรถ
  const handleDelete = async (id) => {
    if(!confirm("คุณแน่ใจไหมว่าจะลบสายรถนี้? จุดจอดข้างในจะหายหมดเลยนะ!")) return;

    try {
      const res = await fetch(`/api/admin/bus-lines/${id}`, {
        method: 'DELETE',
        headers: { 'x-user-id': user?.id }
      });
      
      if (res.ok) {
        fetchBusLines();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">จัดการเส้นทางเดินรถ (Admin)</h1>

      {/* ฟอร์มเพิ่มสายรถ */}
      <div className="bg-white p-6 rounded-xl shadow-md mb-8">
        <h3 className="text-lg font-bold mb-4">เพิ่มสายรถใหม่</h3>
        <form onSubmit={handleAddLine} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input 
                type="text" 
                placeholder="ชื่อสายรถ (เช่น สาย A)" 
                className="border p-2 rounded"
                value={newLine.name}
                onChange={e => setNewLine({...newLine, name: e.target.value})}
                required
            />
            <input 
                type="text" 
                placeholder="รายละเอียด (เช่น วิ่งรอบเมือง)" 
                className="border p-2 rounded"
                value={newLine.description}
                onChange={e => setNewLine({...newLine, description: e.target.value})}
            />
            <div className="flex items-center gap-2">
                <label>สีประจำสาย:</label>
                <input 
                    type="color" 
                    value={newLine.color_code}
                    onChange={e => setNewLine({...newLine, color_code: e.target.value})}
                    className="h-10 w-20"
                />
            </div>
            <button type="submit" className="bg-green-600 text-white p-2 rounded hover:bg-green-700">
                + บันทึกข้อมูล
            </button>
        </form>
      </div>

      {/* ตารางแสดงรายการ */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full text-left">
            <thead className="bg-gray-100 border-b">
                <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">ชื่อสาย</th>
                    <th className="p-4">สี</th>
                    <th className="p-4">รายละเอียด</th>
                    <th className="p-4">จัดการ</th>
                </tr>
            </thead>
            <tbody>
                {busLines.map(line => (
                    <tr key={line.id} className="border-b hover:bg-gray-50">
                        <td className="p-4">{line.id}</td>
                        <td className="p-4 font-bold">{line.name}</td>
                        <td className="p-4">
                            <span className="px-3 py-1 rounded text-white text-sm" style={{backgroundColor: line.color_code}}>
                                {line.color_code}
                            </span>
                        </td>
                        <td className="p-4 text-gray-600">{line.description}</td>
                        <td className="p-4">
                            <button 
                                onClick={() => handleDelete(line.id)}
                                className="text-red-500 hover:text-red-700 border border-red-500 px-3 py-1 rounded"
                            >
                                ลบ
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminRouteManagementPage;