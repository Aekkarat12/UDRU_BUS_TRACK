// src/pages/RouteDetailPage.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StopDetailPopup from '../components/StopDetailPopup'; // เดี๋ยวเราต้องสร้างไฟล์นี้ด้วยในข้อ 3

function RouteDetailPage() {
  const { lineId } = useParams();
  const navigate = useNavigate();
  
  const [routeData, setRouteData] = useState(null);
  const [selectedStop, setSelectedStop] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRouteDetail = async () => {
      try {
        const response = await fetch(`/api/bus-lines/${lineId}`);
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        setRouteData(data);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (lineId) fetchRouteDetail();
  }, [lineId]);

  if (loading) return <div className="p-10 text-center">กำลังโหลดข้อมูล...</div>;
  if (!routeData) return <div className="p-10 text-center text-red-500">ไม่พบข้อมูลเส้นทางนี้</div>;

  return (
    <div className="p-4 md:p-8">
      {/* Header + ปุ่มย้อนกลับ */}
      <div className="flex items-center mb-6 gap-4">
        <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-full shadow hover:bg-gray-100 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
        </button>
        <h2 className="text-2xl font-bold text-gray-800">{routeData.name}</h2>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* แผนที่สายรถ */}
        <div className="flex-1 bg-white p-4 rounded-2xl shadow-md flex items-center justify-center min-h-[400px]">
            <img 
                src={routeData.map_image_url || '/morning.jpg'} 
                alt={routeData.name} 
                onError={(e) => {e.target.src = 'https://via.placeholder.com/800x600?text=Map+Image'}}
                className="w-full h-auto max-h-[600px] object-contain rounded-lg"
            />
        </div>

        {/* ปุ่มจุดจอด */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4">
            <h3 className="text-lg font-bold text-gray-700 mb-2">รายชื่อจุดจอด</h3>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 max-h-[600px] overflow-y-auto pr-2">
                {routeData.stops && routeData.stops.length > 0 ? (
                    routeData.stops.map((stop, index) => (
                        <button
                            key={stop.id}
                            onClick={() => setSelectedStop(stop)}
                            className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-green-500 transition-all text-left flex items-center justify-between group "
                        >
                            <div>
                                <span className="text-xs text-gray-400 block mb-1">จุดจอดที่ {index + 1}</span>
                                <span className="font-bold text-gray-700 group-hover:text-green-600 text-lg">
                                    {stop.name}
                                </span>
                            </div>
                            <span className="bg-gray-100 p-2 rounded-full group-hover:bg-green-100 text-green-600">
                                📍
                            </span>
                        </button>
                    ))
                ) : (
                    <p className="text-gray-400 text-center py-4 border-2 border-dashed rounded-lg">
                        ยังไม่มีจุดจอดในเส้นทางนี้
                    </p>
                )}
            </div>
        </div>
      </div>

      {/* Popup รายละเอียดจุดจอด */}
      <StopDetailPopup 
        stop={selectedStop} 
        onClose={() => setSelectedStop(null)} 
      />
    </div>
  );
}

export default RouteDetailPage;