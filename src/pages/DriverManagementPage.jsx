// src/pages/DriverManagementPage.jsx

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

// --- ไอคอน ---
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;

// --- Popup สำหรับ เพิ่ม/แก้ไข ---
const DriverFormModal = ({ isOpen, onClose, onSave, initialData }) => {
    const [formData, setFormData] = useState(initialData || { username: '', password: '', full_name: '' });
    useEffect(() => { setFormData(initialData || { username: '', password: '', full_name: '' }); }, [initialData]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = (e) => { e.preventDefault(); onSave(formData); };
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
                <h3 className="text-xl font-bold mb-4">{initialData ? 'แก้ไขข้อมูลคนขับรถ' : 'เพิ่มคนขับรถใหม่'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input name="full_name" value={formData.full_name} onChange={handleChange} placeholder="ชื่อ-นามสกุล" className="w-full p-2 border rounded" required />
                    <input name="username" value={formData.username} onChange={handleChange} placeholder="Username" className="w-full p-2 border rounded" required />
                    {!initialData && <input name="password" value={formData.password} onChange={handleChange} placeholder="Password" type="password" className="w-full p-2 border rounded" required />}
                    <div className="flex justify-end space-x-3 pt-2">
                        <button type="button" onClick={onClose} className="bg-gray-200 px-4 py-2 rounded">ยกเลิก</button>
                        <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">บันทึก</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

function DriverManagementPage() {
    const { user: adminUser } = useAuth();
    const [drivers, setDrivers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDriver, setEditingDriver] = useState(null);

    const fetchDrivers = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`http://localhost:3001/api/admin/drivers?page=${pagination.page}&search=${searchTerm}`, {
                headers: { 'x-user-id': adminUser.id }
            });
            const { data, pagination: paginationData } = await response.json();
            setDrivers(data);
            setPagination(paginationData);
        } catch (error) {
            console.error("Fetch drivers error:", error);
        } finally {
            setIsLoading(false);
        }
    }, [searchTerm, pagination.page, adminUser]);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => { if (adminUser?.id) fetchDrivers(); }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [fetchDrivers]);
    
    const handleSaveDriver = async (driverData) => {
        const isEditing = !!driverData.id;
        const url = isEditing ? `http://localhost:3001/api/admin/drivers/${driverData.id}` : 'http://localhost:3001/api/admin/drivers';
        const method = isEditing ? 'PUT' : 'POST';
        
        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'x-user-id': adminUser.id },
                body: JSON.stringify(driverData)
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Failed to save driver');
            }
            // --- เพิ่ม Alert เมื่อทำงานสำเร็จ ---
            alert(isEditing ? 'แก้ไขข้อมูลคนขับสำเร็จ!' : 'เพิ่มคนขับใหม่สำเร็จ!');

            setIsModalOpen(false);
            setEditingDriver(null);
            fetchDrivers();
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    };

    const handleDeleteDriver = async (driverId) => {
        if (window.confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบคนขับรถ ID: ${driverId}?`)) {
            try {
                const response = await fetch(`http://localhost:3001/api/admin/drivers/${driverId}`, {
                    method: 'DELETE',
                    headers: { 'x-user-id': adminUser.id }
                });
                if (!response.ok) throw new Error('Failed to delete driver');
                
                // --- เพิ่ม Alert เมื่อทำงานสำเร็จ ---
                alert('ลบข้อมูลคนขับสำเร็จ!');
                
                fetchDrivers();
            } catch (error) {
                alert('ลบคนขับรถล้มเหลว: ' + error.message);
            }
        }
    };

    const openAddModal = () => { setEditingDriver(null); setIsModalOpen(true); };
    const openEditModal = (driver) => { setEditingDriver(driver); setIsModalOpen(true); };

    return (
        <div className="p-4 md:p-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-gray-800">จัดการคนขับรถ</h2>
                <div className="flex items-center gap-4">
                     <input type="text" placeholder="ค้นหาคนขับรถ..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full md:w-64 p-2 border rounded" />
                    <button onClick={openAddModal} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center shrink-0">
                        <AddIcon />เพิ่มคนขับรถ
                    </button>
                </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    {isLoading ? <p className="p-6 text-center">Loading...</p> : (
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3">ID</th>
                                    <th className="px-6 py-3">Full Name</th>
                                    <th className="px-6 py-3">Username</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {drivers.map((d) => (
                                    <tr key={d.id} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4">{d.id}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900">{d.full_name}</td>
                                        <td className="px-6 py-4">{d.username}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end space-x-3">
                                                <button onClick={() => openEditModal(d)} className="text-blue-600 hover:text-blue-800"><EditIcon /></button>
                                                <button onClick={() => handleDeleteDriver(d.id)} className="text-red-600 hover:text-red-800"><DeleteIcon /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            <div className="flex justify-between items-center mt-4 text-sm text-gray-600">
                <span>หน้า {pagination.page} / {pagination.totalPages} (ทั้งหมด {pagination.total} รายการ)</span>
                <div className="flex space-x-2">
                    <button onClick={() => setPagination(p => ({...p, page: p.page - 1}))} disabled={pagination.page <= 1} className="px-3 py-1 border rounded disabled:opacity-50">ก่อนหน้า</button>
                    <button onClick={() => setPagination(p => ({...p, page: p.page + 1}))} disabled={pagination.page >= pagination.totalPages} className="px-3 py-1 border rounded disabled:opacity-50">ถัดไป</button>
                </div>
            </div>
            
            <DriverFormModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveDriver}
                initialData={editingDriver}
            />
        </div>
    );
}

export default DriverManagementPage;