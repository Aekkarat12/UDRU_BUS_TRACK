// src/components/BusDetailPopup.jsx

function BusDetailPopup({ bus, onClose, onNavigate }) { // เพิ่ม onNavigate
  if (!bus) return null;

  const busName = bus.id.replace('bus-', 'Bus ');

  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-auto overflow-hidden transform transition-all duration-300 animate-slide-up">
        <div className="p-5 relative">
          <button 
              onClick={onClose} 
              className="absolute top-3 right-3 bg-gray-100 p-1.5 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-200 transition-colors"
          >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>

          <div className="flex items-center mb-4">
            <div className="p-3 bg-green-100 rounded-full mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2h8a1 1 0 001-1z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 16h-2v-4h2v4zM3 11h18" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{busName}</h2>
              {/* แสดงชื่อคนขับ ถ้ามี */}
              <p className="text-gray-500">{bus.driver_name || 'กำลังให้บริการ'}</p>
            </div>
          </div>

          {/* ปุ่มสำหรับนำทาง */}
          <button
              onClick={onNavigate}
              className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center hover:bg-blue-700 transition-colors"
          >
              นำทางไปหารถคันนี้
          </button>
        </div>
      </div>
      <style jsx global>{`
        @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slide-up { animation: slideUp 0.4s forwards cubic-bezier(0.25, 0.46, 0.45, 0.94); }
      `}</style>
    </div>
  );
}

export default BusDetailPopup;