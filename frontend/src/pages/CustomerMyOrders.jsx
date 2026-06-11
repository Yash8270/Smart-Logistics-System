import React, { useContext, useEffect, useState } from 'react';
import { Package, Search } from 'lucide-react';
import AppContext from '../context/AppContext';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

const CustomerMyOrders = () => {
  const { orders, getMyOrders, dataLoading } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    getMyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredOrders = orders?.filter(o => 
    o.trackingNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.status?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const columns = [
    { header: 'Tracking Number', render: (row) => <span className="font-semibold text-slate-900">{row.trackingNumber || row.id.substring(0,8)}</span> },
    { header: 'Pickup Address', render: (row) => row.pickupAddress || 'N/A' },
    { header: 'Delivery Address', render: (row) => row.deliveryAddress || 'N/A' },
    { header: 'Weight', render: (row) => `${row.totalWeight || 0} kg` },
    { header: 'Total', render: (row) => `$${row.totalAmount || 0}` },
    { header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { header: 'Date', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A' }
  ];

  if (dataLoading && (!orders || orders.length === 0)) {
    return <LoadingState message="Loading your orders..." />;
  }

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">My Orders</h2>
          <p className="text-sm text-slate-600">Track and manage your shipment requests.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search orders..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 border border-slate-200 bg-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64 shadow-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredOrders.length > 0 ? (
          <DataTable columns={columns} data={filteredOrders} keyField="id" />
        ) : (
          <EmptyState 
            icon={Package}
            title="No orders found" 
            description={searchTerm ? "We couldn't find any orders matching your search." : "You haven't placed any orders yet."}
          />
        )}
      </div>
    </div>
  );
};

export default CustomerMyOrders;
