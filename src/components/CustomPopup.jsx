// src/components/CustomPopup.jsx

// --- ไอคอน ---
const NavigateIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>;

function CustomPopup({ place, onClose, onNavigate }) {
  if (!place) return null;

  return (
    // Panel ที่จะแสดงขึ้นมาจากด้านล่างของจอ
    <div 
      className="absolute bottom-0 left-0 right-0 z-20 p-4"
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-auto overflow-hidden transform transition-all duration-300 animate-slide-up"
      >
        {/* ปุ่มปิด (X) */}
        <button 
            onClick={onClose} 
            className="absolute top-2 right-2 z-10 bg-gray-900 bg-opacity-40 p-1.5 rounded-full text-white hover:bg-opacity-60 transition-colors"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        {/* รูปภาพสถานที่ */}
        <img 
          src={place.image_url || 'https://placehold.co/600x400/e2e8f0/64748b?text=No+Image'} 
          alt={place.name}
          className="w-full h-48 object-cover bg-gray-200"
        />
        
        <div className="p-5">
          {/* ชื่อและที่อยู่ */}
          <h2 className="text-xl font-bold text-gray-900 mb-1 pr-8">
            {place.name}
          </h2>
          <p className="text-gray-500 text-sm mb-4">{place.address}</p>

          {/* ปุ่ม "นำทาง" */}
          <button
              onClick={onNavigate}
              className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center hover:bg-green-700 transition-colors"
          >
              <NavigateIcon />
              นำทาง
          </button>
        </div>
      </div>
      
      {/* Animation สำหรับสไลด์ขึ้น */}
      <style jsx global>{`
        @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slide-up { animation: slideUp 0.4s forwards cubic-bezier(0.25, 0.46, 0.45, 0.94); }
      `}</style>
    </div>
  );
}

export default CustomPopup;