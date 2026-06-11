import React, { useContext, useEffect, useState } from 'react';
import { Box, Search, Plus, Edit2, Trash2, X } from 'lucide-react';
import AppContext from '../context/AppContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import DashboardCard from '../components/DashboardCard';
import toast from 'react-hot-toast';

const AdminWarehouses = () => {
  const { warehouses, getWarehouses, createWarehouse, updateWarehouse, deleteWarehouse, dataLoading } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState(null);
  const [formData, setFormData] = useState({
    name: '', address: '', city: '', state: '', country: '', latitude: '', longitude: '', capacity: 0, contactNumber: '', managerName: '', isActive: true
  });

  useEffect(() => {
    getWarehouses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredWarehouses = warehouses?.filter(w => 
    w.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.city?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getUtilization = (row) => {
    return Number(row.currentUtilization || 0);
  };

  const handleOpenModal = (warehouse = null) => {
    if (warehouse) {
      setEditingWarehouse(warehouse);
      setFormData({
        name: warehouse.name || '',
        address: warehouse.address || '',
        city: warehouse.city || '',
        state: warehouse.state || '',
        country: warehouse.country || '',
        latitude: warehouse.latitude || '',
        longitude: warehouse.longitude || '',
        capacity: warehouse.capacity || 0,
        contactNumber: warehouse.contactNumber || '',
        managerName: warehouse.managerName || '',
        isActive: warehouse.isActive !== false && warehouse.active !== false
      });
    } else {
      setEditingWarehouse(null);
      setFormData({
        name: '', address: '', city: '', state: '', country: '', latitude: '', longitude: '', capacity: 0, contactNumber: '', managerName: '', isActive: true
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingWarehouse(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Warehouse name is required');
      return;
    }
    if (formData.capacity <= 0) {
      toast.error('Capacity must be greater than 0');
      return;
    }

    try {
      if (editingWarehouse) {
        await updateWarehouse(editingWarehouse.id, formData);
        toast.success('Warehouse updated successfully');
      } else {
        await createWarehouse(formData);
        toast.success('Warehouse created successfully');
      }
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save warehouse';
      toast.error(msg);
      console.error(msg, err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this warehouse?')) {
      try {
        await deleteWarehouse(id);
        toast.success('Warehouse deleted successfully');
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to delete warehouse';
        toast.error(msg);
        console.error(msg, err);
      }
    }
  };

  const columns = [
    { header: 'Warehouse Name', render: (row) => <span className="font-semibold text-slate-900">{row.name}</span> },
    { header: 'Location', render: (row) => `${row.city || ''}, ${row.state || ''}` },
    { header: 'Capacity', render: (row) => (
      <div className="w-full bg-slate-200 rounded-full h-2.5">
        <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${getUtilization(row)}%` }}></div>
      </div>
    )},
    { header: 'Utilization', render: (row) => `${getUtilization(row).toFixed(1)}%` },
    { header: 'Status', render: (row) => <StatusBadge status={(row.isActive || row.active) ? (getUtilization(row) > 90 ? 'CRITICAL' : 'OPTIMAL') : 'OFFLINE'} /> },
    { header: 'Actions', render: (row) => (
      <div className="flex space-x-2">
        <button onClick={() => handleOpenModal(row)} className="text-blue-600 hover:text-blue-800 p-1">
          <Edit2 className="w-4 h-4" />
        </button>
        <button onClick={() => handleDelete(row.id)} className="text-red-600 hover:text-red-800 p-1">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    )}
  ];

  if (dataLoading && (!warehouses || warehouses.length === 0)) {
    return <LoadingState message="Loading warehouses..." />;
  }

  return (
    <div className="p-6 h-full flex flex-col relative">
      <div className="grid grid-cols-3 gap-6 mb-8 shrink-0">
        <DashboardCard 
          title="Total Warehouses" 
          value={warehouses?.length || 0} 
          icon={Box} 
          color="primary" 
        />
        <DashboardCard 
          title="Avg Utilization" 
          value={`${warehouses?.length ? Math.round(warehouses.reduce((acc, curr) => acc + getUtilization(curr), 0) / warehouses.length) : 0}%`} 
          icon={Box} 
          color="blue" 
        />
        <DashboardCard 
          title="Critical Capacity" 
          value={warehouses?.filter(w => getUtilization(w) > 90).length || 0} 
          icon={Box} 
          color="red" 
        />
      </div>

      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Warehouses</h2>
        </div>
        <div className="flex space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search warehouses..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 bg-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64 shadow-sm"
            />
          </div>
          <button onClick={() => handleOpenModal()} className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-semibold text-sm shadow-sm transition-colors">
            <Plus className="w-4 h-4 mr-2" />
            Add Warehouse
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredWarehouses.length > 0 ? (
          <DataTable columns={columns} data={filteredWarehouses} keyField="id" />
        ) : (
          <EmptyState 
            icon={Box}
            title="No warehouses found" 
            description={searchTerm ? "Try adjusting your search query." : "No warehouses are currently registered in the system."}
          />
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-lg font-bold text-slate-900">{editingWarehouse ? 'Edit Warehouse' : 'Add New Warehouse'}</h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="overflow-y-auto p-6 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Name</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Address</label>
                  <input type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">City</label>
                  <input type="text" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">State</label>
                  <input type="text" value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Country</label>
                  <input type="text" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Capacity</label>
                  <input required type="number" min="1" value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value.replace(/^0+(?=\d)/, '')})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Latitude</label>
                  <input type="text" value={formData.latitude} onChange={e => setFormData({...formData, latitude: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Longitude</label>
                  <input type="text" value={formData.longitude} onChange={e => setFormData({...formData, longitude: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Manager Name</label>
                  <input type="text" value={formData.managerName} onChange={e => setFormData({...formData, managerName: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Contact Number</label>
                  <input type="text" value={formData.contactNumber} onChange={e => setFormData({...formData, contactNumber: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div className="flex items-center mt-6 col-span-2">
                  <input type="checkbox" id="isActive" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                  <label htmlFor="isActive" className="ml-2 text-sm font-semibold text-slate-700">Is Active</label>
                </div>
              </div>
              
              <div className="mt-8 flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md font-semibold text-sm transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-md font-semibold text-sm transition-colors shadow-sm">
                  {editingWarehouse ? 'Save Changes' : 'Create Warehouse'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminWarehouses;
