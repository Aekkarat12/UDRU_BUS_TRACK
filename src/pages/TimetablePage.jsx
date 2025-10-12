import { differenceInMinutes } from 'date-fns';
import { useEffect, useMemo, useRef, useState } from 'react';

// --- ไอคอน ---
const ClockIcon = ({ colorClass = 'text-gray-500' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${colorClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const ChevronDownIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>;

function TimetablePage() {
  const [locations, setLocations] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [selectedLocationId, setSelectedLocationId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // อัปเดตเวลาปัจจุบันทุก 1 นาที
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [locationsRes, schedulesRes] = await Promise.all([
          fetch('http://localhost:3001/api/locations?limit=200'),
          fetch('http://localhost:3001/api/schedules')
        ]);
        
        if (!locationsRes.ok || !schedulesRes.ok) {
            throw new Error('Failed to fetch initial data');
        }
        
        const locationsJson = await locationsRes.json();
        const schedulesJson = await schedulesRes.json();

        setLocations(locationsJson.data);
        setSchedules(schedulesJson);

        if (locationsJson.data.length > 0) {
          setSelectedLocationId(locationsJson.data[0].id);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);
  
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const filteredSchedule = useMemo(() => {
    if (!selectedLocationId) return [];
    const selectedLocationName = locations.find(l => l.id === selectedLocationId)?.name;
    return schedules
      .filter(item => item.location_name === selectedLocationName)
      .sort((a, b) => a.arrival_time.localeCompare(b.arrival_time));
  }, [selectedLocationId, schedules, locations]);

  const getScheduleStatus = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const scheduleTime = new Date();
    scheduleTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

    const diffMinutes = differenceInMinutes(scheduleTime, currentTime);

    if (diffMinutes < -10) {
        return { style: 'bg-red-100 text-red-500 opacity-60', text: 'ผ่านไปแล้ว', iconColor: 'text-red-400' };
    }
    if (diffMinutes >= -10 && diffMinutes <= 10) {
        return { style: 'bg-yellow-100 text-yellow-700 animate-pulse', text: 'กำลังจะมาถึง', iconColor: 'text-yellow-600' };
    }
    return { style: 'bg-green-50 text-gray-800', text: 'รอบถัดไป', iconColor: 'text-green-600' };
  };

  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes} น.`;
  };

  const selectedLocation = locations.find(l => l.id === selectedLocationId);

  return (
    <div className="p-4 md:p-8">
        <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 gap-4">
            <div>
                <h2 className="text-3xl font-bold text-gray-800">ตารางเวลารถ</h2>
                <p className="text-gray-500">เลือกจุดจอดเพื่อดูเวลาที่รถจะมาถึง</p>
            </div>
            
            {/* --- ส่วน Dropdown ที่นำกลับมา --- */}
            <div className="relative w-full md:w-80" ref={dropdownRef}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    เลือกจุดจอดของคุณ
                </label>
                <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-full bg-white p-3 border border-gray-300 rounded-lg shadow-sm flex justify-between items-center text-left"
                >
                    <span className="truncate">{selectedLocation?.name || 'กำลังโหลด...'}</span>
                    <ChevronDownIcon />
                </button>

                {isDropdownOpen && (
                    <div className="absolute top-full mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl z-20 max-h-60 overflow-y-auto">
                        {locations.map(loc => (
                            <button
                                key={loc.id}
                                onClick={() => {
                                    setSelectedLocationId(loc.id);
                                    setIsDropdownOpen(false);
                                }}
                                className="w-full text-left px-4 py-2 hover:bg-gray-100"
                            >
                                {loc.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>

      {isLoading ? (
        <p className="text-center text-gray-500">กำลังโหลดข้อมูล...</p>
      ) : (
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              รอบรถที่จะมาถึง: <span className="text-green-600">{selectedLocation?.name}</span>
            </h3>
            <ul className="space-y-4">
              {filteredSchedule.length > 0 ? (
                filteredSchedule.map((item, index) => {
                    const status = getScheduleStatus(item.arrival_time);
                    return (
                        <li key={index} className={`flex items-center justify-between p-4 rounded-lg transition-all ${status.style}`}>
                            <div className="flex items-center">
                                <ClockIcon colorClass={status.iconColor} />
                                <span className={`ml-4 font-bold text-xl`}>{formatTime(item.arrival_time)}</span>
                            </div>
                            <span className="font-semibold text-sm">{status.text}</span>
                        </li>
                    );
                })
              ) : (
                <p className="text-gray-500">ไม่มีข้อมูลรอบรถสำหรับจุดจอดนี้ในวันนี้</p>
              )}
            </ul>
          </div>
      )}
    </div>
  );
}

export default TimetablePage;