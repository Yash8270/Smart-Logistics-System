import React, { useContext, useEffect, useState } from 'react';
import { Package, Search, Filter } from 'lucide-react';
import AppContext from '../context/AppContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

const DriverAssignedDeliveries = () => {
  const { deliveries, getMyDeliveries, startDelivery, dataLoading } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    getMyDeliveries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const assignedDeliveries = deliveries?.filter(d => !['COMPLETED', 'FAILED'].includes(d.status)) || [];
  
  const filteredDeliveries = assignedDeliveries.filter(d => 
    d.trackingNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Tracking #', render: (row) => <span className="font-semibold text-slate-900">{row.trackingNumber || row.id.substring(0,8)}</span> },
    { header: 'Pickup', render: (row) => row.order?.pickupAddress || 'N/A' },
    { header: 'Delivery', render: (row) => row.order?.deliveryAddress || 'N/A' },
    { header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { header: 'Actions', render: (row) => (
      row.status === 'ASSIGNED' ? (
        <button 
          onClick={async () => {
            try {
              await startDelivery(row.id);
              await getMyDeliveries(); // Refresh list after starting
            } catch (err) {
              console.error("Failed to start delivery", err);
              alert("Failed to start delivery.");
            }
          }}
          className="text-white bg-primary-600 hover:bg-primary-700 px-3 py-1 rounded-md text-xs font-semibold shadow-sm transition-colors"
        >
          Start Delivery
        </button>
      ) : (
        <span className="text-xs font-bold text-slate-500 uppercase">In Progress</span>
      )
    )}
  ];

  if (dataLoading && (!deliveries || deliveries.length === 0)) {
    return <LoadingState message="Loading your assigned deliveries..." />;
  }

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Assigned Deliveries</h2>
          <p className="text-sm text-slate-600">Manage your active and pending delivery jobs.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search tracking #..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 border border-slate-200 bg-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64 shadow-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredDeliveries.length > 0 ? (
          <DataTable columns={columns} data={filteredDeliveries} keyField="id" />
        ) : (
          <EmptyState 
            icon={Package}
            title="No pending deliveries" 
            description={searchTerm ? "Try adjusting your search query." : "You have no active or assigned deliveries at this time."}
          />
        )}
      </div>
    </div>
  );
};

export default DriverAssignedDeliveries;
