// src/pages/DashboardPage.jsx

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LocationDetailPopup from '../components/LocationDetailPopup.jsx';
import { useAuth } from '../context/AuthContext';
import useGeolocation from '../hooks/useGeolocation';

// --- ไอคอนต่างๆ ---
const MapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 16.382V5.618a1 1 0 00-1.447-.894L15 7m0 10l-6-3m6 3V7" /></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;

const NextBusCard = () => {
  const { isLoading: isLocating, error, getCurrentPosition } = useGeolocation();
  const [nextBus, setNextBus] = useState(null);

  useEffect(() => {
    getCurrentPosition(async (coords) => {
      try {
        const response = await fetch('http://localhost:3001/api/next-bus', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lat: coords.lat, lon: coords.lon })
        });
        const data = await response.json();
        setNextBus(data);
      } catch (apiError) {
        console.error("Next Bus API error:", apiError);
        setNextBus({ message: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' });
      }
    });
  }, []);

  const formatTime = (timeString) => {
    if(!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    return `${hours}:${minutes}`;
  };

  const renderContent = () => {
    if (isLocating) return <p className="text-gray-500">กำลังค้นหาตำแหน่งของคุณ...</p>;
    if (error) return <p className="text-red-500">ไม่สามารถเข้าถึงตำแหน่งได้</p>;
    if (!nextBus) return <p className="text-gray-500">กำลังคำนวณรอบรถ...</p>;
    if (nextBus.message) return <p className="text-gray-500">{nextBus.message}</p>;
    
    return (
        <>
            <p className="text-sm text-gray-500">
                รถรอบถัดไปที่ป้าย <span className="font-bold text-gray-700">{nextBus.stop_name}</span>
            </p>
            <p className="text-5xl font-extrabold text-green-600 my-2">
                {formatTime(nextBus.arrival_time)} น.
            </p>
            <p className="font-semibold text-gray-800">{nextBus.route_name}</p>
        </>
    );
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg h-full flex flex-col">
        <h3 className="text-xl font-bold text-gray-800 mb-4">รถรอบถัดไป</h3>
        <div className="text-center flex-grow flex flex-col justify-center">
            {renderContent()}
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

  useEffect(() => { 
    const fetchLocations = async () => { 
      try { 
        const response = await fetch('http://localhost:3001/api/locations'); 
        if(!response.ok) throw new Error('Network response was not ok'); 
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
      const response = await fetch(`http://localhost:3001/api/locations/${placeId}`); 
      if (!response.ok) throw new Error('Failed to fetch place details'); 
      const placeDetails = await response.json(); 
      setSelectedPlace(placeDetails); 
    } catch (error) { 
      console.error(error); 
      alert('ไม่สามารถโหลดข้อมูลสถานที่ได้'); 
    } finally { 
      setIsLoading(false); 
    } 
  }; 
  
  return ( 
    <> 
      <div className="p-4 md:p-8"> 
        <h2 className="text-3xl font-bold text-gray-800 mb-6">สวัสดี, <span className="text-green-600">{user.full_name || user.username}</span>!</h2> 
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <NextBusCard />
          </div>
          <div className="space-y-6">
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
          </div>
        </div> 
        
        <div> 
          <h3 className="text-xl font-bold text-gray-700 mb-4">ข้อมูลสถานที่</h3> 
          <div className="flex flex-wrap gap-3"> 
            {locations.map(place => ( 
              <button key={place.id} onClick={() => handlePlaceClick(place.id)} className="bg-white px-4 py-2 rounded-full text-sm font-semibold text-gray-600 shadow-sm hover:bg-gray-200 hover:shadow-md transition-all duration-200 disabled:opacity-50" disabled={isLoading} > 
                {place.name} 
              </button> 
            ))} 
          </div> 
        </div> 
      </div> 
      <LocationDetailPopup place={selectedPlace} onClose={() => setSelectedPlace(null)} /> 
    </> 
  ); 
}

export default DashboardPage;