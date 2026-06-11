import React, { useContext, useEffect, useState } from 'react';
import { Users, Search, Filter, Plus, Edit2, Trash2, X, Eye } from 'lucide-react';
import AppContext from '../context/AppContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import DashboardCard from '../components/DashboardCard';
import toast from 'react-hot-toast';
import driverImg from '../assets/driver.jpg';
import api from '../services/api';

const AdminDrivers = () => {
  const { drivers, getDrivers, createDriverProfile, updateDriver, deleteDriver, dataLoading } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [viewingDriver, setViewingDriver] = useState(null);

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '', phoneNumber: '',
    vehicleNumber: '', vehicleType: 'VAN', licenseNumber: '', status: 'AVAILABLE'
  });

  useEffect(() => {
    getDrivers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredDrivers = drivers?.filter(d => {
    const matchesSearch = d.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          d.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          d.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          d.vehicleNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'ALL' || d.status === statusFilter;
    return matchesSearch && matchesFilter;
  }) || [];

  const handleOpenAddEditModal = (driver = null) => {
    if (driver) {
      setEditingDriver(driver);
      setFormData({
        firstName: driver.user?.firstName || '',
        lastName: driver.user?.lastName || '',
        email: driver.user?.email || '', // Email might not be editable but shown
        password: '',
        phoneNumber: driver.user?.phoneNumber || '',
        vehicleNumber: driver.vehicleNumber || '',
        vehicleType: driver.vehicleType || 'VAN',
        licenseNumber: driver.licenseNumber || '',
        status: driver.status || 'AVAILABLE'
      });
    } else {
      setEditingDriver(null);
      setFormData({
        firstName: '', lastName: '', email: '', password: '', phoneNumber: '',
        vehicleNumber: '', vehicleType: 'VAN', licenseNumber: '', status: 'AVAILABLE'
      });
    }
    setIsAddEditModalOpen(true);
  };

  const handleCloseAddEditModal = () => {
    setIsAddEditModalOpen(false);
    setEditingDriver(null);
  };

  const handleOpenDetailsModal = (driver) => {
    setViewingDriver(driver);
    setIsDetailsModalOpen(true);
  };

  const handleCloseDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setViewingDriver(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    // Basic Validation
    if (!formData.firstName || !formData.lastName || !formData.vehicleNumber || !formData.licenseNumber) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (editingDriver) {
        // Edit Mode
        await updateDriver(editingDriver.id, {
          firstName: formData.firstName,
          lastName: formData.lastName,
          phoneNumber: formData.phoneNumber,
          vehicleNumber: formData.vehicleNumber,
          vehicleType: formData.vehicleType,
          licenseNumber: formData.licenseNumber,
          status: formData.status
        });
        toast.success('Driver updated successfully');
      } else {
        // Add Mode
        if (!formData.email || !formData.password) {
          toast.error('Email and password are required for new drivers');
          return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(formData.email)) {
          toast.error('Invalid email format');
          return;
        }

        // STEP 1: Create User
        const userResponse = await api.post('/api/auth/register', {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          phoneNumber: formData.phoneNumber,
          role: 'DRIVER'
        });

        if (!userResponse.userId) {
          throw new Error('Backend did not return userId. Ensure AuthService is updated.');
        }

        // STEP 2: Create Driver Profile
        await createDriverProfile({
          userId: userResponse.userId,
          vehicleNumber: formData.vehicleNumber,
          vehicleType: formData.vehicleType,
          licenseNumber: formData.licenseNumber
        });

        toast.success('Driver created successfully');
      }
      handleCloseAddEditModal();
    } catch (err) {
      const msg = err.message || err.response?.data?.message || 'Failed to save driver';
      toast.error(msg);
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to deactivate/delete this driver?')) {
      try {
        await deleteDriver(id);
        toast.success('Driver deleted successfully');
      } catch (err) {
        const msg = err.message || err.response?.data?.message || 'Failed to delete driver';
        toast.error(msg);
        console.error(err);
      }
    }
  };

  const columns = [
    { header: 'Driver Name', render: (row) => (
      <div className="flex items-center space-x-3">
        <img src={driverImg} alt="Driver" className="h-8 w-8 rounded-full object-cover border border-slate-200" />
        <span className="font-semibold text-slate-900">{row.user?.firstName} {row.user?.lastName}</span>
      </div>
    )},
    { header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { header: 'Current Location', render: (row) => row.currentLatitude ? `${row.currentLatitude.toFixed(4)}, ${row.currentLongitude.toFixed(4)}` : 'Unknown' },
    { header: 'Vehicle', render: (row) => `${row.vehicleNumber || ''} - ${row.vehicleType || 'Standard Van'}` },
    { header: 'Actions', render: (row) => (
      <div className="flex space-x-2">
        <button onClick={() => handleOpenDetailsModal(row)} className="text-primary-600 hover:text-primary-800 p-1" title="View Details">
          <Eye className="w-4 h-4" />
        </button>
        <button onClick={() => handleOpenAddEditModal(row)} className="text-blue-600 hover:text-blue-800 p-1" title="Edit">
          <Edit2 className="w-4 h-4" />
        </button>
        <button onClick={() => handleDelete(row.id)} className="text-red-600 hover:text-red-800 p-1" title="Delete">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    )}
  ];

  if (dataLoading && (!drivers || drivers.length === 0)) {
    return <LoadingState message="Loading drivers..." />;
  }

  return (
    <div className="p-6 h-full flex flex-col relative">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mb-8 shrink-0">
        <DashboardCard 
          title="Total Drivers" 
          value={drivers?.length || 0} 
          icon={Users} 
          color="primary" 
        />
        <DashboardCard 
          title="Available" 
          value={drivers?.filter(d => d.status === 'AVAILABLE').length || 0} 
          icon={Users} 
          color="green" 
        />
        <DashboardCard 
          title="Assigned" 
          value={drivers?.filter(d => d.status === 'ASSIGNED').length || 0} 
          icon={Users} 
          color="blue" 
        />
        <DashboardCard 
          title="Pickup Progress" 
          value={drivers?.filter(d => d.status === 'PICKUP_IN_PROGRESS').length || 0} 
          icon={Users} 
          color="orange" 
        />
        <DashboardCard 
          title="Delivery Progress" 
          value={drivers?.filter(d => d.status === 'DELIVERY_IN_PROGRESS').length || 0} 
          icon={Users} 
          color="indigo" 
        />
        <DashboardCard 
          title="Offline" 
          value={drivers?.filter(d => d.status === 'OFFLINE').length || 0} 
          icon={Users} 
          color="slate" 
        />
        <DashboardCard 
          title="Avg Rating" 
          value={drivers?.length ? (drivers.reduce((acc, curr) => acc + (curr.rating || 5.0), 0) / drivers.length).toFixed(1) : '5.0'} 
          icon={Users} 
          color="yellow" 
        />
      </div>
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Drivers Management</h2>
          <p className="text-sm text-slate-600">Manage fleet personnel and track assignments.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search drivers..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 bg-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64 shadow-sm"
            />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none flex items-center pl-10 pr-8 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="PICKUP_IN_PROGRESS">Pickup In Progress</option>
              <option value="DELIVERY_IN_PROGRESS">Delivery In Progress</option>
              <option value="OFFLINE">Offline</option>
            </select>
            <Filter className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <button onClick={() => handleOpenAddEditModal()} className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 font-semibold text-sm shadow-sm transition-colors">
            <Plus className="w-4 h-4 mr-2" /> Add Driver
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredDrivers.length > 0 ? (
          <DataTable columns={columns} data={filteredDrivers} keyField="id" />
        ) : (
          <EmptyState 
            icon={Users}
            title="No drivers found" 
            description={searchTerm ? "Try adjusting your search query." : "No drivers are currently registered in the system."}
          />
        )}
      </div>

      {/* Add/Edit Modal */}
      {isAddEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-lg font-bold text-slate-900">{editingDriver ? 'Edit Driver' : 'Add New Driver'}</h3>
              <button type="button" onClick={handleCloseAddEditModal} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="overflow-y-auto p-6 flex-1">
              <div className="mb-6">
                <h4 className="text-md font-semibold text-slate-800 mb-3 pb-2 border-b border-slate-100">Personal Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">First Name *</label>
                    <input required type="text" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Last Name *</label>
                    <input required type="text" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Email {editingDriver ? '(Read-only)' : '*'}</label>
                    <input required={!editingDriver} type="email" disabled={!!editingDriver} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-slate-100 disabled:text-slate-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Phone Number</label>
                    <input type="tel" value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  </div>
                  {!editingDriver && (
                    <div className="col-span-2">
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Password *</label>
                      <input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-md font-semibold text-slate-800 mb-3 pb-2 border-b border-slate-100">Driver Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Vehicle Number *</label>
                    <input required type="text" value={formData.vehicleNumber} onChange={e => setFormData({...formData, vehicleNumber: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">License Number *</label>
                    <input required type="text" value={formData.licenseNumber} onChange={e => setFormData({...formData, licenseNumber: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Vehicle Type</label>
                    <select value={formData.vehicleType} onChange={e => setFormData({...formData, vehicleType: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
                      <option value="BIKE">Bike</option>
                      <option value="VAN">Van</option>
                      <option value="TRUCK">Truck</option>
                    </select>
                  </div>
                  {editingDriver && (
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
                      <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
                        <option value="AVAILABLE">Available</option>
                        <option value="ASSIGNED">Assigned</option>
                        <option value="PICKUP_IN_PROGRESS">Pickup In Progress</option>
                        <option value="DELIVERY_IN_PROGRESS">Delivery In Progress</option>
                        <option value="OFFLINE">Offline</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mt-8 flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={handleCloseAddEditModal} className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md font-semibold text-sm transition-colors">Cancel</button>
                <button type="submit" className="px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-md font-semibold text-sm transition-colors shadow-sm">
                  {editingDriver ? 'Save Changes' : 'Create Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {isDetailsModalOpen && viewingDriver && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-900">Driver Details</h3>
              <button onClick={handleCloseDetailsModal} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex items-center space-x-4 mb-6">
                <img src={driverImg} alt="Driver" className="h-16 w-16 rounded-full object-cover border-2 border-primary-100" />
                <div>
                  <h4 className="text-xl font-bold text-slate-900">{viewingDriver.user?.firstName} {viewingDriver.user?.lastName}</h4>
                  <StatusBadge status={viewingDriver.status} className="mt-1" />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500 font-semibold mb-1">Contact Information</p>
                  <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                    <p className="text-sm"><span className="font-medium text-slate-700">Email:</span> {viewingDriver.user?.email}</p>
                    <p className="text-sm"><span className="font-medium text-slate-700">Phone:</span> {viewingDriver.user?.phoneNumber || 'N/A'}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-slate-500 font-semibold mb-1">Vehicle Details</p>
                  <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                    <p className="text-sm"><span className="font-medium text-slate-700">Vehicle Number:</span> <span className="font-mono">{viewingDriver.vehicleNumber}</span></p>
                    <p className="text-sm"><span className="font-medium text-slate-700">Vehicle Type:</span> {viewingDriver.vehicleType}</p>
                    <p className="text-sm"><span className="font-medium text-slate-700">License Number:</span> <span className="font-mono">{viewingDriver.licenseNumber}</span></p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-slate-500 font-semibold mb-1">Performance Stats</p>
                  <div className="bg-slate-50 rounded-lg p-3 flex justify-between items-center">
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Total Deliveries</p>
                      <p className="text-lg font-bold text-slate-900">{viewingDriver.totalDeliveries || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Rating</p>
                      <p className="text-lg font-bold text-yellow-600">★ {(viewingDriver.rating || 5.0).toFixed(1)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDrivers;
