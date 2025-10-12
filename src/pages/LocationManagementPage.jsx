// src/pages/LocationManagementPage.jsx

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

// --- ไอคอน ---
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;

// --- ฟอร์มสำหรับ เพิ่ม/แก้ไข ---
const LocationForm = ({ initialData, onSave, onCancel, isSaving }) => {
    const [formData, setFormData] = useState(initialData || { name: '', address: '', latitude: '', longitude: '', image_url: '', description: '', opening_hours: '' });
    useEffect(() => { setFormData(initialData || { name: '', address: '', latitude: '', longitude: '', image_url: '', description: '', opening_hours: '' }); }, [initialData]);
    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = (e) => { e.preventDefault(); onSave(formData); };
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input name="name" value={formData.name} onChange={handleChange} placeholder="ชื่อสถานที่" className="w-full p-2 border rounded" required />
            <input name="address" value={formData.address} onChange={handleChange} placeholder="ที่อยู่โดยย่อ" className="w-full p-2 border rounded" required />
            <div className="grid grid-cols-2 gap-4">
                <input name="latitude" value={formData.latitude} onChange={handleChange} placeholder="Latitude" className="w-full p-2 border rounded" required />
                <input name="longitude" value={formData.longitude} onChange={handleChange} placeholder="Longitude" className="w-full p-2 border rounded" required />
            </div>
            <input name="image_url" value={formData.image_url} onChange={handleChange} placeholder="Image URL (ถ้ามี)" className="w-full p-2 border rounded" />
            <input name="opening_hours" value={formData.opening_hours} onChange={handleChange} placeholder="เวลาเปิด-ปิด" className="w-full p-2 border rounded" />
            <textarea name="description" value={formData.description} onChange={handleChange} placeholder="รายละเอียดเพิ่มเติม" className="w-full p-2 border rounded" rows="3"></textarea>
            <div className="flex justify-end space-x-3 pt-2">
                {onCancel && <button type="button" onClick={onCancel} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">ยกเลิก</button>}
                <button type="submit" disabled={isSaving} className="bg-green-600 text-white px-4 py-2 rounded disabled:bg-green-300">
                    {isSaving ? 'กำลังบันทึก...' : (initialData ? 'บันทึกการเปลี่ยนแปลง' : 'เพิ่มสถานที่')}
                </button>
            </div>
        </form>
    );
};

// --- Popup สำหรับแก้ไข ---
const EditLocationModal = ({ location, onClose, onSave, isSaving }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
            <h3 className="text-xl font-bold mb-4">แก้ไขสถานที่ (ID: {location.id})</h3>
            <LocationForm initialData={location} onSave={onSave} onCancel={onClose} isSaving={isSaving} />
        </div>
    </div>
);

// --- Popup สำหรับเพิ่ม ---
const AddLocationModal = ({ isOpen, onClose, onSave, isSaving }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
                <h3 className="text-xl font-bold mb-4">เพิ่มสถานที่ใหม่</h3>
                <LocationForm onSave={onSave} onCancel={onClose} isSaving={isSaving} />
            </div>
        </div>
    );
};


function LocationManagementPage() {
    const { user: adminUser } = useAuth();
    const [locations, setLocations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [editingLocation, setEditingLocation] = useState(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [searchTerm, setSearchTerm] = useState('');

    const fetchLocations = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`http://localhost:3001/api/locations?page=${pagination.page}&search=${searchTerm}`);
            const { data, pagination: paginationData } = await response.json();
            setLocations(data);
            setPagination(paginationData);
        } catch(error) {
            console.error("Failed to fetch locations:", error);
        } finally {
            setIsLoading(false);
        }
    }, [pagination.page, searchTerm]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchLocations();
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [fetchLocations]);
    
    const handleCreate = async (locationData) => {
        setIsSaving(true);
        try {
            const response = await fetch('http://localhost:3001/api/admin/locations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-user-id': adminUser.id },
                body: JSON.stringify(locationData)
            });
            if (!response.ok) throw new Error('Failed to create location');
            alert('เพิ่มสถานที่ใหม่สำเร็จ!');
            setIsAddModalOpen(false);
            fetchLocations();
        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdate = async (locationData) => {
        setIsSaving(true);
        try {
            const response = await fetch(`http://localhost:3001/api/admin/locations/${locationData.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-user-id': adminUser.id },
                body: JSON.stringify(locationData)
            });
            if (!response.ok) throw new Error('Failed to update location');
            
            // --- ALERT SUCCESS (TASK 2b) ---
            alert('อัปเดตข้อมูลสำเร็จ!');
            
            setEditingLocation(null);
            fetchLocations();
        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (locationId) => {
        if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบสถานที่นี้?')) {
            try {
                const response = await fetch(`http://localhost:3001/api/admin/locations/${locationId}`, {
                    method: 'DELETE',
                    headers: { 'x-user-id': adminUser.id }
                });
                if (!response.ok) throw new Error('Failed to delete location');
                alert('ลบข้อมูลสำเร็จ!');
                fetchLocations();
            } catch (error) {
                alert(`Error: ${error.message}`);
            }
        }
    };
    
    const handleEditClick = (locationToEdit) => {
        const formattedLocation = {
            ...locationToEdit,
            latitude: locationToEdit.lonlat.lat,
            longitude: locationToEdit.lonlat.lon,
        };
        setEditingLocation(formattedLocation);
    };

    return (
        <div className="p-4 md:p-8">
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <h2 className="text-3xl font-bold text-gray-800">จัดการสถานที่ / จุดจอด</h2>
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <input type="text" placeholder="ค้นหา..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full md:w-64 p-2 border rounded" />
                    <button onClick={() => setIsAddModalOpen(true)} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center shrink-0">
                        <AddIcon />เพิ่มสถานที่
                    </button>
                </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    {isLoading ? <p className="p-6 text-center">Loading...</p> : (
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3">ID</th>
                                    <th className="px-6 py-3">ชื่อสถานที่</th>
                                    <th className="px-6 py-3">ที่อยู่</th>
                                    <th className="px-6 py-3">เวลาเปิด-ปิด</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {locations.map((loc) => (
                                    <tr key={loc.id} className="bg-white border-b">
                                        <td className="px-6 py-4">{loc.id}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900">{loc.name}</td>
                                        <td className="px-6 py-4">{loc.address}</td>
                                        <td className="px-6 py-4">{loc.opening_hours || '-'}</td>
                                        <td className="px-6 py-4 text-right">
                                            {/* --- REPLACE TEXT WITH ICONS (TASK 1) --- */}
                                            <div className="flex justify-end space-x-4">
                                                <button onClick={() => handleEditClick(loc)} className="text-blue-600 hover:text-blue-800 transition-colors">
                                                    <EditIcon />
                                                </button>
                                                <button onClick={() => handleDelete(loc.id)} className="text-red-600 hover:text-red-800 transition-colors">
                                                    <DeleteIcon />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            <AddLocationModal 
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSave={handleCreate}
                isSaving={isSaving}
            />
            {editingLocation && (
                <EditLocationModal
                    location={editingLocation}
                    onClose={() => setEditingLocation(null)}
                    onSave={handleUpdate}
                    isSaving={isSaving}
                />
            )}
        </div>
    );
}

export default LocationManagementPage;