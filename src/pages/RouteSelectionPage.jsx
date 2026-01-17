// src/pages/RouteSelectionPage.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ไอคอนแผนที่ (SVG)
const MapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 16.382V5.618a1 1 0 00-1.447-.894L15 7m0 10l-6-3m6 3V7" /></svg>;

function RouteSelectionPage() {
  const navigate = useNavigate();
  // ตัวแปรเก็บข้อมูลสายรถ
  const [busLines, setBusLines] = useState([]);
  const [loading, setLoading] = useState(true);

  // ดึงข้อมูลจาก API เมื่อหน้าเว็บโหลด
  useEffect(() => {
    const fetchBusLines = async () => {
      try {
        const response = await fetch('/api/bus-lines');
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        setBusLines(data);
      } catch (error) {
        console.error("Error fetching bus lines:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBusLines();
  }, []);

  if (loading) return <div className="p-10 text-center text-gray-500">กำลังโหลดข้อมูล...</div>;

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">เส้นทางเดินรถ</h2>
      
      <div className="bg-white p-6 md:p-10 rounded-2xl shadow-sm min-h-[60vh] flex flex-col md:flex-row gap-8 items-center justify-center">
        
        {/* รูปแผนที่รวม */}
        <div className="w-full md:w-3/5 flex justify-center p-4">
            <img 
                src="/morning.jpg"
                className="relative w-full h-[400px] object-cover rounded-2xl shadow-xl border-4 border-white transform transition duration-500 "
                alt="University Map" 
            />
        </div>

        {/* รายการปุ่มเลือกสายรถ */}
        <div className="w-full md:w-1/3 flex flex-col gap-6">
            {busLines.length === 0 ? (
                <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-xl">
                    <p className="text-gray-500">ยังไม่มีข้อมูลสายรถ</p>
                    <p className="text-sm text-gray-400 mt-1">กรุณาเพิ่มข้อมูลใน Database</p>
                </div>
            ) : (
                busLines.map((line) => (
                    <button
                        key={line.id}
                        onClick={() => navigate(`/routemapdriver/${line.id}`)}
                        className="bg-white border-2 border-gray-100 p-6 rounded-2xl shadow-md hover:shadow-xl hover:border-green-500 transition-all flex items-center gap-4 group text-left w-full hover:scale-[1.02]"
                    >
                        <div 
                            className="p-4 rounded-full text-white shadow-lg group-hover:scale-110 transition-transform flex-shrink-0"
                            style={{ backgroundColor: line.color_code || '#10B981' }}
                        >
                            <MapIcon />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800">{line.name}</h3>
                            <p className="text-gray-500 text-sm line-clamp-2">{line.description}</p>
                        </div>
                    </button>
                ))
            )}
        </div>
      </div>
    </div>
  );
}

export default RouteSelectionPage;