import React, { useContext, useEffect, useMemo } from 'react';
import { Map, Activity, Truck, AlertTriangle } from 'lucide-react';
import AppContext from '../context/AppContext';
import LoadingState from '../components/LoadingState';
import DashboardCard from '../components/DashboardCard';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';

const LogisticsControlTower = () => {
  const { 
    drivers, getDrivers, 
    deliveries, getDeliveries,
    warehouses, getWarehouses,
    inventory, getInventory,
    dataLoading 
  } = useContext(AppContext);

  useEffect(() => {
    getDrivers();
    getDeliveries();
    getWarehouses();
    getInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeVehicles = drivers?.filter(d => 
    d.status === 'ASSIGNED' || 
    d.status === 'PICKUP_IN_PROGRESS' || 
    d.status === 'DELIVERY_IN_PROGRESS'
  ).length || 0;

  const incidentsCount = useMemo(() => {
    let count = 0;
    count += deliveries?.filter(d => d.status === 'FAILED').length || 0;
    count += drivers?.filter(d => d.status === 'OFFLINE').length || 0;
    count += warehouses?.filter(w => Number(w.currentUtilization || 0) > 90).length || 0;
    count += inventory?.filter(i => i.quantity <= i.reorderLevel).length || 0;
    return count;
  }, [deliveries, drivers, warehouses, inventory]);

  const operationsFeed = useMemo(() => {
    const feed = [];
    
    // Delivery current states
    deliveries?.forEach(del => {
      feed.push({
        id: `del-${del.id}`,
        type: 'Delivery',
        status: del.status,
        message: `Delivery ${del.id.substring(0,8)} is currently ${del.status}`,
        timestamp: new Date(del.updatedAt || del.createdAt || Date.now())
      });
    });

    // Driver current states (focusing on offline or active assignment)
    drivers?.forEach(dr => {
      if (dr.status === 'OFFLINE' || dr.status === 'PICKUP_IN_PROGRESS' || dr.status === 'DELIVERY_IN_PROGRESS') {
        feed.push({
          id: `drv-${dr.id}`,
          type: 'Driver',
          status: dr.status,
          message: `Driver ${dr.user?.firstName} ${dr.user?.lastName} is currently ${dr.status}`,
          timestamp: new Date(dr.updatedAt || dr.createdAt || Date.now())
        });
      }
    });

    // Low stock states
    inventory?.forEach(inv => {
      if (inv.quantity <= inv.reorderLevel) {
        feed.push({
          id: `inv-${inv.id}`,
          type: 'Inventory',
          status: 'LOW_STOCK',
          message: `Inventory for ${inv.product?.name} is currently below reorder level (${inv.quantity} left)`,
          timestamp: new Date(inv.updatedAt || inv.createdAt || Date.now())
        });
      }
    });

    return feed.sort((a, b) => b.timestamp - a.timestamp).slice(0, 15);
  }, [deliveries, drivers, inventory]);

  if (dataLoading && (!drivers || !deliveries)) {
    return <LoadingState message="Connecting to operational data..." />;
  }

  return (
    <div className="flex-1 w-full bg-slate-50 flex flex-col p-6 h-full overflow-y-auto">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Control Tower</h2>
          <p className="text-sm text-slate-600">Live operational tracking and data feeds.</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-6">
        <DashboardCard 
          title="Active Vehicles" 
          value={activeVehicles} 
          icon={Truck} 
          color="primary" 
        />
        <DashboardCard 
          title="Avg Speed" 
          value="Data unavailable" 
          icon={Activity} 
          color="slate" 
        />
        <DashboardCard 
          title="Congestion" 
          value="Data unavailable" 
          icon={Map} 
          color="slate" 
        />
        <DashboardCard 
          title="Incidents" 
          value={incidentsCount} 
          icon={AlertTriangle} 
          color={incidentsCount > 0 ? 'red' : 'green'} 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-[600px] flex-1">
        {/* Left Col: Map and Locations */}
        <div className="xl:col-span-8 flex flex-col space-y-6 h-full">
           {/* Map Box */}
           <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col items-center justify-center shrink-0 min-h-[250px]">
              <EmptyState 
                icon={Map}
                title="Live Map Provider Not Configured" 
                description="Geospatial map rendering requires a third-party mapping provider. Text-based coordinates are displayed below."
              />
           </div>

           {/* Driver Locations */}
           <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex-1 overflow-hidden flex flex-col">
              <h3 className="text-lg font-bold text-slate-900 mb-4 shrink-0">Driver Location Data</h3>
              <div className="flex-1 overflow-y-auto">
                 <table className="w-full text-left border-collapse">
                   <thead className="sticky top-0 bg-white">
                     <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                       <th className="p-3">Driver Name</th>
                       <th className="p-3">Latitude</th>
                       <th className="p-3">Longitude</th>
                       <th className="p-3">Status</th>
                     </tr>
                   </thead>
                   <tbody className="text-sm">
                     {drivers?.map(d => (
                       <tr key={d.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                         <td className="p-3 font-semibold text-slate-900">{d.user?.firstName} {d.user?.lastName}</td>
                         <td className="p-3 text-slate-600">{d.currentLatitude ?? 'Location unavailable'}</td>
                         <td className="p-3 text-slate-600">{d.currentLongitude ?? 'Location unavailable'}</td>
                         <td className="p-3"><StatusBadge status={d.status} /></td>
                       </tr>
                     ))}
                     {(!drivers || drivers.length === 0) && (
                       <tr>
                         <td colSpan="4" className="p-4 text-center text-sm text-slate-500">No driver data available.</td>
                       </tr>
                     )}
                   </tbody>
                 </table>
              </div>
           </div>
        </div>

        {/* Right Col: Insights and Feed */}
        <div className="xl:col-span-4 flex flex-col space-y-6 h-full">
           {/* Insights Panel */}
           <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 shrink-0">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Operational Insights</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                  <div className="text-2xl font-bold text-blue-600">{deliveries?.filter(d => d.status === 'ASSIGNED' || d.status === 'STARTED').length || 0}</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Active Deliveries</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                  <div className="text-2xl font-bold text-green-600">{deliveries?.filter(d => d.status === 'COMPLETED').length || 0}</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Completed</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                  <div className="text-2xl font-bold text-red-600">{deliveries?.filter(d => d.status === 'FAILED').length || 0}</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Failed</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                  <div className="text-2xl font-bold text-orange-600">{inventory?.filter(i => i.quantity <= i.reorderLevel).length || 0}</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Low Stock Alerts</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                  <div className="text-2xl font-bold text-primary-600">{warehouses?.filter(w => w.isActive || w.active).length || warehouses?.length || 0}</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Active Warehouses</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                  <div className="text-2xl font-bold text-slate-800">{drivers?.filter(d => d.status !== 'OFFLINE').length || 0}</div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Drivers Online</div>
                </div>
              </div>
           </div>

           {/* Live Feed */}
           <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex-1 overflow-hidden flex flex-col">
              <h3 className="text-lg font-bold text-slate-900 mb-4 shrink-0">Current State Feed</h3>
              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                 {operationsFeed.map(event => (
                   <div key={event.id} className="relative pl-4 border-l-2 border-slate-200">
                     <div className={`absolute -left-[5px] top-1.5 w-2 h-2 rounded-full ${event.status === 'FAILED' || event.status === 'LOW_STOCK' || event.status === 'OFFLINE' ? 'bg-red-500' : 'bg-primary-500'}`}></div>
                     <p className="text-xs font-semibold text-slate-500 mb-0.5">{event.timestamp.toLocaleString()}</p>
                     <p className="text-sm font-medium text-slate-900">{event.message}</p>
                   </div>
                 ))}
                 {operationsFeed.length === 0 && (
                   <p className="text-sm text-slate-500 text-center mt-4">No active states tracked.</p>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default LogisticsControlTower;
