// src/components/StopDetailPopup.jsx
import React from 'react';

const StopDetailPopup = ({ stop, onClose }) => {
  if (!stop) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden z-10 animate-fade-in-up">
        <div className="flex justify-between items-start p-6 pb-2">
            <div>
                <h3 className="text-xl font-bold text-gray-800">{stop.name}</h3>
                <p className="text-sm text-gray-500">ลำดับที่ {stop.stop_order || '-'}</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition text-2xl font-bold">&times;</button>
        </div>

        <div className="p-4 flex justify-center">
             <img 
                src={stop.image_url} 
                alt={stop.name}
                onError={(e) => {e.target.src = 'https://via.placeholder.com/400x250?text=No+Image'}} 
                className="rounded-xl shadow-md w-full h-48 object-cover"
             />
        </div>

        <div className="p-6 pt-0">
            <h4 className="font-bold text-gray-800 mb-2">รายละเอียดสถานที่</h4>
            <p className="text-gray-600 text-sm leading-relaxed">
                {stop.detail || "ไม่มีรายละเอียดเพิ่มเติม"}
            </p>
        </div>
      </div>
    </div>
  );
};

export default StopDetailPopup;