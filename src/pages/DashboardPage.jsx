// src/pages/DashboardPage.jsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LocationDetailPopup from "../components/LocationDetailPopup.jsx";
import { useAuth } from "../context/AuthContext";
import useGeolocation from "../hooks/useGeolocation";

// --- ไอคอนต่างๆ ---
const MapIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-8 w-8 text-white"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 16.382V5.618a1 1 0 00-1.447-.894L15 7m0 10l-6-3m6 3V7"
    />
  </svg>
);
const ClockIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-8 w-8 text-white"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const NextBusCard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  // อัปเดตเวลาทุกวินาที (Real-time)
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Logic คำนวณรอบรถตามช่วงเวลาที่คุณกำหนด ---
  const getRoundInfo = () => {
    const hour = currentTime.getHours(); // ดึงชั่วโมงปัจจุบัน (0-23)

    // ช่วงเวลา 06:00 - 12:00 (รอบเช้า)
    if (hour >= 6 && hour <= 12) {
      return {
        status: "รอบเช้า",
        timeRange: "07:30 - 09:30",
        colorClass: "text-green-600", // สีเขียว
      };
    }
    // ช่วงเวลา 13:00 - 20:00 (รอบเย็น)
    else if (hour >= 13 && hour <= 20) {
      return {
        status: "รอบเย็น",
        timeRange: "16:00 - 17:30",
        colorClass: "text-green-500", // สีส้ม (เพื่อให้แตกต่าง หรือแก้เป็น text-green-600 ก็ได้)
      };
    }
    // นอกเหนือจากนั้น (ไม่มีรอบรถ)
    else {
      return {
        status: "ไม่มีรอบรถ",
        timeRange: "-",
        colorClass: "text-gray-400", // สีเทา
      };
    }
  };

  const roundInfo = getRoundInfo();

  // จัดรูปแบบวันที่ (เช่น วันจันทร์ที่ 1 มกราคม 2567)
  const dateString = currentTime.toLocaleDateString("th-TH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // จัดรูปแบบเวลา (เช่น 14:30:45)
  const timeString = currentTime.toLocaleTimeString("th-TH");

  return (
    <div className="w-full bg-white p-6 rounded-xl shadow-lg h-full flex flex-col justify-between">
      <div className="w-full flex flex-col gap-2">
        {/* แถวที่ 1: รอบรถปัจจุบัน */}
        <div className="flex flex-wrap items-baseline justify-start gap-2">
          <span className="text-gray-600 font-bold text-lg">
            รอบรถปัจจุบัน :
          </span>
          <span
            className={`text-green-600 font-bold text-lg ${roundInfo.colorClass}`}
          >
            {roundInfo.status}
          </span>
        </div>
        {/* แสดงสถานะรอบ (เช้า/เย็น/ไม่มี) */}
        {/* <p className={`text-4xl font-bold mb-3 ${roundInfo.colorClass}`}>
            {roundInfo.status}
          </p> */}

        {/* แสดงช่วงเวลารอบรถ */}
        <div className="flex flex-wrap items-baseline justify-start gap-2">
          <span className="text-gray-600 font-bold text-lg">เวลารอบรถ :</span>
          <span className="text-green-600 font-bold text-lg">
            {roundInfo.timeRange}
          </span>
        </div>
      </div>

      {/* --- ส่วนที่ 2: เวลาปัจจุบัน --- */}
      <div className="text-right pb-2 flex-grow">
        <h1 className="text-3xl font-bold text-gray-600 mb-12">เวลาปัจจุบัน</h1>
        <p className="text-7xl md:text-8xl font-black text-green-600 tracking-tighter leading-none drop-shadow-sm">
          {timeString}{" "}
          <span className="text-3xl md:text-4xl font-bold text-gray-600 ml-2">
            น .
          </span>
        </p>
      </div>

      {/* --- ส่วนที่ 1: แถบ วันนี้ --- */}
      <div className="flex flex-wrap items-baseline justify-start gap-2">
        <span className="text-gray-600 font-bold text-lg">วันนี้ :</span>
        <span className="text-green-600 font-bold text-lg">{dateString}</span>
      </div>
    </div>
  );
};

function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [locations, setLocations] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  //สร้างตัวแปรควบคุม Popup และ รูปภาพ
const [showRoutePopup, setShowRoutePopup] = useState(false);
const [routeTime, setRouteTime] = useState('morning');

const routeImages = {
  morning: "/morning.jpg",
  evening: "/evening.jpg"
};


  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await fetch("http://localhost:3001/api/locations");
        if (!response.ok) throw new Error("Network response was not ok");
        const { data } = await response.json();
        setLocations(data);
      } catch (error) {
        console.error("Failed to fetch locations list:", error);
      }
    };
    fetchLocations();
  }, []);

  const handlePlaceClick = async (placeId) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3001/api/locations/${placeId}`
      );
      if (!response.ok) throw new Error("Failed to fetch place details");
      const placeDetails = await response.json();
      setSelectedPlace(placeDetails);
    } catch (error) {
      console.error(error);
      alert("ไม่สามารถโหลดข้อมูลสถานที่ได้");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="p-4 md:p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">
          สวัสดี,{" "}
          <span className="text-green-600">
            {user.full_name || user.username}
          </span>
        </h2>

        {/* --- 1. ส่วนแสดงรอบรถ (เต็มความกว้าง) --- */}
        <div className="w-full mb-8">
          <NextBusCard />
        </div>

        {/* แถบเมนูด้านข้าง */}
        {/* <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/map')}>
              <div className="flex items-center space-x-4">
                <div className="bg-green-500 p-3 rounded-full"><MapIcon/></div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">แผนที่เดินทาง</h3>
                  <p className="text-gray-500 text-sm">ดูตำแหน่งรถรับ-ส่ง</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/timetable')}>
              <div className="flex items-center space-x-4">
                <div className="bg-blue-500 p-3 rounded-full"><ClockIcon/></div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">ตารางเวลารถ</h3>
                  <p className="text-gray-500 text-sm">ตรวจสอบรอบเวลา</p>
                </div>
              </div>
            </div>
          </div> */}

        <div>
          <h3 className="text-xl font-bold text-black-700 mb-4">
            ตัวเลือกที่แนะนำ
          </h3>

          <div className="flex flex-wrap gap-3">
            <div className="grid grid-cols-3 gap-4 w-full">
              <div
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => {
                  setRouteTime('morning');
                  setShowRoutePopup(true);
                }}
              >
                <div className="flex items-center space-x-4">
                  <div className="bg-green-500 p-3 rounded-full">
                    <MapIcon />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      เส้นทางการเดินรถ
                    </h3>
                    <p className="text-gray-500 text-sm">
                      ตรวจสอบเส้นทางที่รถวิ่งผ่าน
                    </p>
                  </div>
                </div>
              </div>
              <div
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate("/timetable")}
              >
                <div className="flex items-center space-x-4">
                  <div className="bg-blue-500 p-3 rounded-full">
                    <ClockIcon />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      ตารางเวลารถ
                    </h3>
                    <p className="text-gray-500 text-sm">ตรวจสอบรอบเวลา</p>
                  </div>
                </div>
              </div>
              <div
                className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate("/map")}
              >
                <div className="flex items-center space-x-4">
                  <div className="bg-green-500 p-3 rounded-full">
                    <MapIcon />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      แผนที่เดินทาง
                    </h3>
                    <p className="text-gray-500 text-sm">ดูตำแหน่งรถรับ-ส่ง</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ตัวเลทอกที่แนะนำ */}
            {/* {locations.map(place => ( 
              <button key={place.id} onClick={() => handlePlaceClick(place.id)} className="bg-white px-4 py-2 rounded-full text-sm font-bold text-gray-700 shadow-sm hover:bg-gray-200 hover:shadow-md transition-all duration-200 disabled:opacity-50" disabled={isLoading} > 
                {place.name} 
              </button> 
            ))}  */}
          </div>
        </div>
      </div>
      <LocationDetailPopup
        place={selectedPlace}
        onClose={() => setSelectedPlace(null)}
      />
      {/* ✅ 3. เพิ่มส่วนแสดงผล Popup ใหม่ */}
      {showRoutePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={() => setShowRoutePopup(false)}
            ></div>

            {/* Modal Content */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden z-10 flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b bg-gray-50">
                    <h3 className="text-lg font-bold text-gray-800">
                        {routeTime === 'morning' ? '🌞 รอบเช้า' : '🌙 รอบเย็น'} - เส้นทางการเดินรถ
                    </h3>
                    <button 
                        onClick={() => setShowRoutePopup(false)}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 hover:bg-red-500 hover:text-white transition"
                    >
                        &times;
                    </button>
                </div>

                {/* Image Area */}
                <div className="p-4 bg-gray-100 flex justify-center items-center flex-grow overflow-auto">
                    <img 
                        src={routeImages[routeTime]} 
                        alt="Route Map" 
                        className="max-w-full h-auto object-contain rounded-lg shadow-md"
                    />
                </div>

                {/* Footer Buttons */}
                <div className="p-4 bg-white border-t flex justify-center gap-4">
                    <button 
                        onClick={() => setRouteTime('morning')}
                        className={`px-6 py-2 rounded-full font-bold transition-all ${
                            routeTime === 'morning' 
                            ? 'bg-yellow-400 text-black shadow-md scale-105' 
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                    >
                        🌞 รอบเช้า
                    </button>
                    <button 
                        onClick={() => setRouteTime('evening')}
                        className={`px-6 py-2 rounded-full font-bold transition-all ${
                            routeTime === 'evening' 
                            ? 'bg-blue-800 text-white shadow-md scale-105' 
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                    >
                        🌙 รอบเย็น
                    </button>
                </div>
            </div>
        </div>
      )}

    </>
  );
}

export default DashboardPage;
