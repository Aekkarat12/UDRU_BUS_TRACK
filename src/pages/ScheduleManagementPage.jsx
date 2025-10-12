// src/pages/ScheduleManagementPage.jsx

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';

// --- ไอคอน ---
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;


function ScheduleManagementPage() {
    const { user: adminUser } = useAuth();
    const [locations, setLocations] = useState([]);
    const [schedules, setSchedules] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [newEntry, setNewEntry] = useState({ location_id: '', arrival_time: '' });
    const [selectedLocationId, setSelectedLocationId] = useState('');

    const fetchSchedules = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:3001/api/schedules');
            if (!response.ok) throw new Error("Failed to fetch schedules");
            const data = await response.json();
            
            const grouped = data.reduce((acc, current) => {
                const key = current.location_name;
                if (!acc[key]) acc[key] = [];
                acc[key].push(current);
                acc[key].sort((a, b) => a.arrival_time.localeCompare(b.arrival_time));
                return acc;
            }, {});
            setSchedules(grouped);
        } catch (error) {
            console.error("Failed to fetch schedules", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchLocations = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:3001/api/locations?limit=200');
            if (!response.ok) throw new Error("Failed to fetch locations");
            const { data } = await response.json();
            setLocations(data);
            if (data.length > 0 && !selectedLocationId) {
                setSelectedLocationId(data[0].id);
            }
        } catch (error) {
             console.error("Failed to fetch locations", error);
        }
    }, [selectedLocationId]);

    useEffect(() => {
        fetchSchedules();
        fetchLocations();
    }, [fetchSchedules, fetchLocations]);

    const filteredSchedules = useMemo(() => {
        if (!selectedLocationId || Object.keys(schedules).length === 0) return [];
        const selectedLocation = locations.find(loc => loc.id === selectedLocationId);
        return schedules[selectedLocation?.name] || [];
    }, [selectedLocationId, schedules, locations]);


    const handleAddSchedule = async (e) => { e.preventDefault(); try { await fetch('http://localhost:3001/api/admin/schedules', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-user-id': adminUser.id }, body: JSON.stringify(newEntry) }); setNewEntry({ location_id: '', arrival_time: '' }); fetchSchedules(); alert('เพิ่มรอบเวลาสำเร็จ!'); } catch (error) { alert('เกิดข้อผิดพลาด: ' + error.message); } };
    const handleDeleteSchedule = async (scheduleId) => { if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรอบเวลานี้?')) { try { await fetch(`http://localhost:3001/api/admin/schedules/${scheduleId}`, { method: 'DELETE', headers: { 'x-user-id': adminUser.id } }); fetchSchedules(); alert('ลบรอบเวลาสำเร็จ!'); } catch (error) { alert('เกิดข้อผิดพลาด: ' + error.message); } } };

    return (
        <div className="p-4 md:p-8">

            {/* --- ส่วนหัวข้อที่แก้ไขใหม่ --- */}
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <h2 className="text-3xl font-bold text-gray-800">จัดการตารางเวลา</h2>
                
                {/* --- Dropdown ถูกย้ายมาที่นี่ --- */}
                <div className="w-full md:w-auto">
                    <select 
                        id="location-select"
                        value={selectedLocationId}
                        onChange={e => setSelectedLocationId(parseInt(e.target.value))}
                        className="w-full md:w-80 p-2 border border-gray-300 rounded-md shadow-sm bg-white"
                        aria-label="เลือกจุดจอด"
                    >
                        {locations.map(loc => (
                            <option key={loc.id} value={loc.id}>
                                {loc.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">เพิ่มรอบเวลาใหม่</h3>
                <form onSubmit={handleAddSchedule} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <select value={newEntry.location_id} onChange={e => setNewEntry({...newEntry, location_id: e.target.value})} className="w-full p-2 border rounded bg-white" required>
                        <option value="" disabled>-- เลือกจุดจอด --</option>
                        {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                    <input value={newEntry.arrival_time} onChange={e => setNewEntry({...newEntry, arrival_time: e.target.value})} type="time" className="w-full p-2 border rounded" required />
                    <button type="submit" className="bg-green-600 text-white p-2 rounded hover:bg-green-700 flex items-center justify-center">
                        <AddIcon />เพิ่มรอบเวลา
                    </button>
                </form>
            </div>
            
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    {isLoading && <p className="p-6 text-center">กำลังโหลดข้อมูล...</p>}
                    {!isLoading && filteredSchedules.length === 0 && <p className="p-6 text-center text-gray-500">ไม่พบข้อมูลตารางเวลาสำหรับจุดจอดนี้</p>}
                    {!isLoading && filteredSchedules.length > 0 && (
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 w-3/4">เวลาที่มาถึง</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                               {filteredSchedules.map((item) => (
                                    <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-800">{item.arrival_time.substring(0, 5)} น.</td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => handleDeleteSchedule(item.id)} className="text-red-600 hover:text-red-800">
                                                <DeleteIcon/>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ScheduleManagementPage;