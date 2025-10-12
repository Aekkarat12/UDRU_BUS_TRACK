// src/components/UserMarkerPopup.jsx

function UserMarkerPopup({ onClose, onFindNearestStop }) {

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

          <div className="flex flex-col items-center text-center">
            <div className="p-3 bg-blue-100 rounded-full mb-3">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
               </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900">คุณอยู่ที่นี่</h2>
            <p className="text-gray-500 text-sm mb-4">ตำแหน่งปัจจุบันของคุณ</p>
            <button
                onClick={onFindNearestStop}
                className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center hover:bg-blue-700 transition-colors"
            >
                ค้นหาป้ายรถที่ใกล้ที่สุด
            </button>
          </div>
        </div>
      </div>
      <style jsx global>{`
        @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slide-up { animation: slideUp 0.4s forwards cubic-bezier(0.25, 0.46, 0.45, 0.94); }
      `}</style>
    </div>
  );
}

export default UserMarkerPopup;