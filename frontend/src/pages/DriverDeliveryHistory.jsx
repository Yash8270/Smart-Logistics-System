import React, { useContext, useEffect, useState } from 'react';
import { CheckCircle, Search, Filter } from 'lucide-react';
import AppContext from '../context/AppContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

const DriverDeliveryHistory = () => {
  const { deliveries, getMyDeliveries, dataLoading } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    getMyDeliveries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const historyDeliveries = deliveries?.filter(d => ['COMPLETED', 'FAILED', 'DELIVERED', 'CANCELLED'].includes(d.status)) || [];
  
  const filteredDeliveries = historyDeliveries.filter(d => 
    d.trackingNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Tracking #', render: (row) => <span className="font-semibold text-slate-900">{row.trackingNumber || row.id.substring(0,8)}</span> },
    { header: 'Pickup', render: (row) => row.order?.pickupAddress || 'N/A' },
    { header: 'Delivery', render: (row) => row.order?.deliveryAddress || 'N/A' },
    { header: 'Date', render: (row) => row.actualDeliveryTime ? new Date(row.actualDeliveryTime).toLocaleDateString() : (row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : 'N/A') },
    { header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
  ];

  if (dataLoading && (!deliveries || deliveries.length === 0)) {
    return <LoadingState message="Loading your delivery history..." />;
  }

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Delivery History</h2>
          <p className="text-sm text-slate-600">Review your past completed deliveries.</p>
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
            icon={CheckCircle}
            title="No past deliveries" 
            description={searchTerm ? "Try adjusting your search query." : "You have not completed any deliveries yet."}
          />
        )}
      </div>
    </div>
  );
};

export default DriverDeliveryHistory;
