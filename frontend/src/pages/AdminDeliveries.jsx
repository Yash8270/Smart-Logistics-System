import React, { useContext, useEffect, useState } from 'react';
import { Package, Search, Filter, X, MapPin } from 'lucide-react';
import AppContext from '../context/AppContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import DashboardCard from '../components/DashboardCard';
import toast from 'react-hot-toast';

const AdminDeliveries = () => {
  const { 
    deliveries, getDeliveries, dataLoading,
    startDelivery, completeDelivery, failDelivery, updateDeliveryLocation
  } = useContext(AppContext);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [failReason, setFailReason] = useState('');

  useEffect(() => {
    getDeliveries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredDeliveries = deliveries?.filter(d => {
    const matchesSearch = d.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          d.status?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'ALL' || d.status === statusFilter;
    return matchesSearch && matchesFilter;
  }) || [];

  const handleOpenModal = (delivery) => {
    setSelectedDelivery(delivery);
    setFailReason('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDelivery(null);
    setFailReason('');
  };

  const handleStart = async () => {
    try {
      await startDelivery(selectedDelivery.id);
      toast.success('Delivery started successfully');
      getDeliveries();
      handleCloseModal();
    } catch (err) {
      toast.error('Failed to start delivery');
    }
  };

  const handleComplete = async () => {
    try {
      await completeDelivery(selectedDelivery.id);
      toast.success('Delivery completed successfully');
      getDeliveries();
      handleCloseModal();
    } catch (err) {
      toast.error('Failed to complete delivery');
    }
  };

  const handleFail = async () => {
    if (!failReason) {
      toast.error('Failure reason is required');
      return;
    }
    try {
      await failDelivery(selectedDelivery.id, failReason);
      toast.success('Delivery marked as failed');
      getDeliveries();
      handleCloseModal();
    } catch (err) {
      toast.error('Failed to update delivery');
    }
  };

  const handleLocationUpdate = async () => {
    try {
      // Simulating a location update with random nearby coordinates
      const lat = (selectedDelivery.currentLatitude || 19.0760) + (Math.random() - 0.5) * 0.01;
      const lon = (selectedDelivery.currentLongitude || 72.8777) + (Math.random() - 0.5) * 0.01;
      await updateDeliveryLocation(selectedDelivery.id, lat, lon);
      toast.success('Location updated successfully');
      getDeliveries();
      handleCloseModal();
    } catch (err) {
      toast.error('Failed to update location');
    }
  };

  const columns = [
    { header: 'Delivery ID', render: (row) => <span className="font-semibold text-slate-900">{row.id.substring(0,8)}</span> },
    { header: 'Destination', render: (row) => row.order?.deliveryAddress || 'N/A' },
    { header: 'Driver', render: (row) => {
        const driverName = row.driver?.user ? `${row.driver.user.firstName} ${row.driver.user.lastName}` : 'Unassigned';
        return <span className="text-slate-600">{driverName}</span>;
    }},
    { header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { header: 'Last Updated', render: (row) => {
        const dateString = row.updatedAt || row.createdAt;
        return dateString ? new Date(dateString).toLocaleDateString() : 'N/A';
    }},
    { header: 'Completed At', render: (row) => row.status === 'COMPLETED' && row.completedAt ? new Date(row.completedAt).toLocaleString() : '-' },
    { header: 'Actions', render: (row) => (
      <button onClick={() => handleOpenModal(row)} className="text-primary-600 hover:text-primary-800 text-xs font-semibold px-2 py-1 bg-primary-50 rounded-md">Track</button>
    )}
  ];

  if (dataLoading && (!deliveries || deliveries.length === 0)) {
    return <LoadingState message="Loading global deliveries..." />;
  }

  return (
    <div className="p-6 h-full flex flex-col relative">
      <div className="grid grid-cols-4 gap-6 mb-8 shrink-0">
        <DashboardCard 
          title="Total Deliveries" 
          value={deliveries?.length || 0} 
          icon={Package} 
          color="primary" 
        />
        <DashboardCard 
          title="Active / In Transit" 
          value={deliveries?.filter(d => d.status === 'STARTED' || d.status === 'ASSIGNED').length || 0} 
          icon={Package} 
          color="blue" 
        />
        <DashboardCard 
          title="Completed" 
          value={deliveries?.filter(d => d.status === 'COMPLETED').length || 0} 
          icon={Package} 
          color="green" 
        />
        <DashboardCard 
          title="Failed" 
          value={deliveries?.filter(d => d.status === 'FAILED').length || 0} 
          icon={Package} 
          color="red" 
        />
      </div>
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Deliveries Management</h2>
          <p className="text-sm text-slate-600">Track all active and historical deliveries.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={getDeliveries}
            className="flex items-center justify-center p-2 text-slate-500 hover:text-primary-600 hover:bg-primary-50 border border-slate-200 rounded-md transition-colors bg-white shadow-sm"
            title="Refresh Data"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search Delivery ID or Status..." 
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
              <option value="CREATED">Created</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="STARTED">Started</option>
              <option value="COMPLETED">Completed</option>
              <option value="FAILED">Failed</option>
            </select>
            <Filter className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-white rounded-xl shadow-sm border border-slate-200">
        {filteredDeliveries.length > 0 ? (
          <DataTable columns={columns} data={filteredDeliveries} keyField="id" />
        ) : (
          <EmptyState 
            icon={Package}
            title="No deliveries found" 
            description={searchTerm ? "Try adjusting your search query." : "No deliveries are currently available."}
          />
        )}
      </div>

      {isModalOpen && selectedDelivery && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0 bg-slate-50">
              <h3 className="text-lg font-bold text-slate-900 flex items-center">
                <Package className="w-5 h-5 mr-2 text-primary-600" />
                Delivery Details
              </h3>
              <button type="button" onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 bg-white rounded-full p-1 shadow-sm">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6 flex-1 bg-white">
              <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                
                <div className="col-span-2 flex items-center justify-between bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                    <StatusBadge status={selectedDelivery.status} />
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery ID</p>
                    <p className="font-mono text-sm font-semibold text-slate-800">{selectedDelivery.id}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Order ID</p>
                  <p className="text-sm font-semibold text-slate-800">{selectedDelivery.order?.id || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Tracking Number</p>
                  <p className="text-sm font-semibold text-slate-800">{selectedDelivery.order?.trackingNumber || selectedDelivery.id.split('-')[0].toUpperCase()}</p>
                </div>
                
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Customer</p>
                  <p className="text-sm font-semibold text-slate-800">{selectedDelivery.order?.customer ? `${selectedDelivery.order.customer.firstName} ${selectedDelivery.order.customer.lastName}` : 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Driver</p>
                  <p className="text-sm font-semibold text-slate-800">{selectedDelivery.driver?.user ? `${selectedDelivery.driver.user.firstName} ${selectedDelivery.driver.user.lastName}` : 'Unassigned'}</p>
                </div>

                <div className="col-span-2">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center"><MapPin className="w-3 h-3 mr-1" /> Origin Warehouse</p>
                  <p className="text-sm font-semibold text-slate-800 bg-slate-50 p-3 rounded-md border border-slate-100">{selectedDelivery.warehouse?.name || 'N/A'}</p>
                </div>
                
                <div className="col-span-2">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center"><MapPin className="w-3 h-3 mr-1" /> Pickup Address</p>
                  <p className="text-sm font-medium text-slate-700 bg-slate-50 p-3 rounded-md border border-slate-100">{selectedDelivery.order?.pickupAddress || 'N/A'}</p>
                </div>
                
                <div className="col-span-2">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center"><MapPin className="w-3 h-3 mr-1" /> Delivery Address</p>
                  <p className="text-sm font-medium text-slate-700 bg-slate-50 p-3 rounded-md border border-slate-100">{selectedDelivery.order?.deliveryAddress || 'N/A'}</p>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Route Distance</p>
                  <p className="text-sm font-semibold text-slate-800">{selectedDelivery.routeDistanceKm ? `${selectedDelivery.routeDistanceKm.toFixed(2)} km` : 'Pending'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Estimated Time</p>
                  <p className="text-sm font-semibold text-slate-800">{selectedDelivery.estimatedTimeMinutes ? `${selectedDelivery.estimatedTimeMinutes} mins` : 'Pending'}</p>
                </div>

                <div className="col-span-2">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Current Coordinates</p>
                  <p className="text-sm font-mono text-slate-600 bg-slate-50 p-2 rounded-md inline-block border border-slate-100">
                    Lat: {selectedDelivery.currentLatitude || '0.0000'}, Lng: {selectedDelivery.currentLongitude || '0.0000'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Created At</p>
                  <p className="text-sm text-slate-600">{selectedDelivery.createdAt ? new Date(selectedDelivery.createdAt).toLocaleString() : 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Started At</p>
                  <p className="text-sm text-slate-600">{selectedDelivery.startedAt ? new Date(selectedDelivery.startedAt).toLocaleString() : 'Not Started'}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Completed At</p>
                  <p className="text-sm text-slate-600">{selectedDelivery.completedAt ? new Date(selectedDelivery.completedAt).toLocaleString() : 'Not Completed'}</p>
                </div>

                {selectedDelivery.status === 'FAILED' && (
                  <div className="col-span-2 bg-red-50 border border-red-200 p-4 rounded-lg mt-2">
                    <p className="text-xs font-bold text-red-800 uppercase tracking-wider mb-1">Failure Reason</p>
                    <p className="text-sm font-semibold text-red-900">{selectedDelivery.failureReason || 'No reason provided'}</p>
                  </div>
                )}
                
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row justify-between items-center shrink-0 space-y-3 sm:space-y-0">
              <div className="flex-1 w-full flex items-center space-x-3">
                
                {selectedDelivery.status === 'ASSIGNED' && (
                  <button onClick={handleStart} className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-bold shadow-sm hover:bg-blue-700 transition-colors w-full sm:w-auto">
                    Start Delivery
                  </button>
                )}
                
                {selectedDelivery.status === 'STARTED' && (
                  <>
                    <button onClick={handleLocationUpdate} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md text-sm font-bold shadow-sm hover:bg-slate-300 transition-colors">
                      Update Location
                    </button>
                    <button onClick={handleComplete} className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-bold shadow-sm hover:bg-green-700 transition-colors">
                      Complete Delivery
                    </button>
                    <div className="flex flex-1 items-center space-x-2 ml-4">
                      <input 
                        type="text" 
                        placeholder="Reason for failure..." 
                        value={failReason}
                        onChange={(e) => setFailReason(e.target.value)}
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                      <button onClick={handleFail} className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-bold shadow-sm hover:bg-red-700 transition-colors shrink-0">
                        Fail
                      </button>
                    </div>
                  </>
                )}

                {(selectedDelivery.status === 'COMPLETED' || selectedDelivery.status === 'FAILED' || selectedDelivery.status === 'CREATED') && (
                  <span className="text-sm text-slate-500 italic">No actions available for {selectedDelivery.status} deliveries.</span>
                )}
                
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDeliveries;
