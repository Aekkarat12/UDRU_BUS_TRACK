// src/components/LocationDetailPopup.jsx

import { useNavigate } from 'react-router-dom';

// --- ไอคอน ---
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const MapPinIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;

function LocationDetailPopup({ place, onClose }) {
  const navigate = useNavigate();
  if (!place) return null;

  const handleViewOnMap = () => {
    onClose(); 
    navigate('/map'); 
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4 animate-fade-in-fast"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden transform transition-all duration-300 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* --- ปุ่มปิด (X) ย้ายมาตำแหน่งนี้แล้ว --- */}
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 z-20 bg-black bg-opacity-40 p-1.5 rounded-full text-white hover:bg-opacity-60 transition-all duration-200"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <div className="relative">
            <img 
              src={place.image_url || 'https://placehold.co/600x400/e2e8f0/64748b?text=Image+Not+Available'} 
              alt={place.name}
              className="w-full h-64 object-cover bg-gray-200"
            />
        </div>
        
        <div className="p-6">
          {/* --- ลดขนาดฟอนต์ของชื่อสถานที่ --- */}
          <h2 className="text-2xl font-bold text-gray-900 mb-1 pr-10">
            {place.name}
          </h2>
          <p className="text-gray-500 mb-4">{place.address}</p>
          
          {place.opening_hours && (
            <div className="flex items-center text-md text-gray-600 mb-4 p-3 bg-gray-50 rounded-lg">
              <ClockIcon />
              <span className="ml-2 font-medium">{place.opening_hours}</span>
            </div>
          )}
          
          <h3 className="text-lg font-semibold text-gray-800 mb-2">รายละเอียด</h3>
          <p className="text-gray-600 leading-relaxed max-h-24 overflow-y-auto">
            {place.description || 'ไม่มีข้อมูลรายละเอียด'}
          </p>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <button
                onClick={handleViewOnMap}
                className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center hover:bg-green-700 transition-colors"
            >
                <MapPinIcon />
                ดูบนแผนที่
            </button>
        </div>
      </div>
      <style jsx global>{`
        @keyframes fadeInFast { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in-fast { animation: fadeInFast 0.3s forwards cubic-bezier(0.25, 0.46, 0.45, 0.94); }
      `}</style>
    </div>
  );
}

export default LocationDetailPopup;