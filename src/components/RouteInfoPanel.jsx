// src/components/RouteInfoPanel.jsx

function RouteInfoPanel({ routeInfo, onClose }) {
  if (!routeInfo) return null;

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 p-4 bg-white rounded-xl shadow-2xl w-11/12 max-w-md animate-slide-up">
        <div className="relative">
            <h3 className="text-lg font-bold text-gray-800">ข้อมูลเส้นทาง</h3>
            <p className="text-sm text-gray-500 mb-2">
                ไปยัง: <span className="font-semibold">{routeInfo.name}</span>
            </p>
            <button 
                onClick={onClose} 
                className="absolute -top-1 -right-1 text-gray-400 hover:text-gray-700"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
        <div className="flex justify-around mt-2">
            <div className="text-center">
                <p className="text-xs text-gray-500">ระยะทาง</p>
                <p className="text-xl font-bold text-blue-600">{routeInfo.distance} กม.</p>
            </div>
            <div className="text-center">
                <p className="text-xs text-gray-500">เวลาเดินทาง</p>
                <p className="text-xl font-bold text-blue-600">~ {routeInfo.duration} นาที</p>
            </div>
        </div>
        <style jsx global>{`
          @keyframes slideUp { from { transform: translate(-50%, 100%); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
          .animate-slide-up { animation: slideUp 0.4s forwards cubic-bezier(0.25, 0.46, 0.45, 0.94); }
        `}</style>
    </div>
  );
}

export default RouteInfoPanel;